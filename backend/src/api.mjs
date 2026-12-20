// HTTP API (Amazon API Gateway → Lambda). Identity comes from the Cognito JWT.
import { randomUUID } from "node:crypto";
import { SFNClient, StartSyncExecutionCommand } from "@aws-sdk/client-sfn";
import { ddb, TABLE, getGroup, put, update, batchPut, seal, unseal, authorize, json } from "./common.mjs";
import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { dropout } from "./engine.mjs";
import { leanCheckDraw } from "./lean.mjs";
import { demo } from "./demo.mjs";
import { runDraw, isRunning } from "./draw-trace.mjs";

const sfn = new SFNClient({});
const lower = (s) => String(s ?? "").trim().toLowerCase();

function publicView(group, email) {
  const { meta, members } = group;
  return {
    id: meta.id, name: meta.name, budget: meta.budget, currency: meta.currency ?? "INR", exchangeDate: meta.exchangeDate,
    organizer: meta.organizer, isOrganizer: meta.organizer === email, status: meta.status,
    drawTrace: meta.drawTrace && { ...meta.drawTrace, status: meta.drawTrace.status === "running" && !isRunning(meta.drawTrace) ? "interrupted" : meta.drawTrace.status },
    commitment: meta.commitment, drawInfo: meta.drawInfo, impossible: meta.impossible, lastRepair: meta.lastRepair,
    exclusions: meta.exclusions ?? [], createdAt: meta.createdAt,
    members: members.map((m) => ({ idx: m.idx, name: m.name, email: m.email, active: m.active !== false,
      hasWishlist: !!(m.wishlist && m.wishlist.length), isMe: m.email === email })),
    me: members.find((m) => m.email === email) ? { wishlist: members.find((m) => m.email === email).wishlist ?? [] } : null,
  };
}

// Only the judge setup supplies initial wishlists. Regular users edit their own after joining.
export async function createGroup(email, body, wishlists) {
  const gid = randomUUID().slice(0, 8);
  const members = (body.members ?? []).map((m) => ({ name: String(m.name).slice(0, 60), email: lower(m.email) })).filter((m) => m.email);
  if (body.organizerPlays !== false && !members.some((m) => m.email === email))
    members.unshift({ name: body.organizerName || email.split("@")[0], email });
  if (members.length < 3) throw Object.assign(new Error("A Secret Santa needs at least 3 people."), { status: 400 });
  const exclusions = (body.exclusions ?? []).filter(([a, b]) => a !== b && a < members.length && b < members.length);
  const meta = { pk: `GROUP#${gid}`, sk: "META", id: gid, name: String(body.name ?? "Secret Santa").slice(0, 80),
    budget: Number(body.budget) || 500, currency: body.currency ?? "INR", exchangeDate: body.exchangeDate ?? "2026-12-25",
    organizer: email, status: "open", exclusions, createdAt: new Date().toISOString() };
  const items = [meta, ...members.map((m, idx) => ({ pk: `GROUP#${gid}`, sk: `MEMBER#${String(idx).padStart(3, "0")}`, idx, ...m, active: true,
    ...(wishlists?.[idx]?.length ? { wishlist: wishlists[idx] } : {}) }))];
  const index = new Map();
  for (const m of members) index.set(m.email, { pk: `USER#${m.email}`, sk: `GROUP#${gid}`, groupId: gid, name: meta.name,
    role: m.email === email ? "organiser" : "member", exchangeDate: meta.exchangeDate });
  if (!index.has(email)) index.set(email, { pk: `USER#${email}`, sk: `GROUP#${gid}`, groupId: gid, name: meta.name, role: "organiser", exchangeDate: meta.exchangeDate });
  await batchPut([...items, ...index.values()]);
  return gid;
}

export const handler = async (event) => {
  if (event.routeKey === "POST /demo") return demo(createGroup, event);
  const claims = event.requestContext?.authorizer?.jwt?.claims ?? {};
  const email = lower(claims.email);
  if (!email || ![true, "true"].includes(claims.email_verified)) return json(401, { error: "Sign in with a verified email address." });
  const method = event.requestContext.http.method;
  const route = event.routeKey; // e.g. "GET /groups/{id}"
  const id = event.pathParameters?.id;
  const body = event.body ? JSON.parse(event.isBase64Encoded ? Buffer.from(event.body, "base64").toString() : event.body) : {};

  try {
    if (route === "GET /me/groups") {
      const r = await ddb.send(new QueryCommand({ TableName: TABLE, KeyConditionExpression: "pk = :p",
        ExpressionAttributeValues: { ":p": `USER#${email}` } }));
      return json(200, { groups: (r.Items ?? []).map((i) => ({ id: i.groupId, name: i.name, role: i.role, exchangeDate: i.exchangeDate })) });
    }

    if (route === "POST /groups") {
      if (email.endsWith("@demo.sorted.invalid")) return json(403, { error: "Sign in with your own email to create a group." });
      const contacts = (body.members ?? []).map(m => lower(m.email));
      if (contacts.some(address => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address) || address.endsWith(".invalid")) ||
          new Set([email, ...contacts]).size !== contacts.length + 1)
        return json(400, { error: "Use a different valid email address for each player." });
      try { return json(201, { id: await createGroup(email, body) }); }
      catch (e) { if (e.status) return json(e.status, { error: e.message }); throw e; }
    }

    const group = id ? await getGroup(id) : null;
    if (id && !group) return json(404, { error: "group not found" });

    if (route === "GET /groups/{id}") {
      const z = await authorize(email, "ViewGroup", { type: "Group" }, group);
      if (z.decision !== "ALLOW") return json(403, { error: "Not a member of this group", cedar: z });
      return json(200, publicView(group, email));
    }

    if (route === "PUT /groups/{id}/wishlist") {
      const z = await authorize(email, "EditWishlist", { type: "Group" }, group);
      if (z.decision !== "ALLOW") return json(403, { error: "denied", cedar: z });
      const me = group.members.find((m) => m.email === email);
      if (!me) return json(403, { error: "organiser is not playing" });
      const wishlist = (body.wishlist ?? []).slice(0, 10).map((w) => String(w).slice(0, 140));
      await update({ Key: { pk: `GROUP#${id}`, sk: me.sk }, UpdateExpression: "SET wishlist = :w", ExpressionAttributeValues: { ":w": wishlist } });
      return json(200, { ok: true, wishlist });
    }

    if (route === "POST /groups/{id}/draw") {
      const beforeAccess = Date.now();
      const z = await authorize(email, "RunDraw", { type: "Group" }, group);
      if (z.decision !== "ALLOW") return json(403, { error: "Only the organiser can run the draw", cedar: z });
      const { code, data } = await runDraw(id, Date.now() - beforeAccess, () =>
        sfn.send(new StartSyncExecutionCommand({ stateMachineArn: process.env.STATE_MACHINE_ARN,
          input: JSON.stringify({ groupId: id }) })));
      return json(code, data);
    }

    // Read *your own* assignment — or try to read someone else's (the "peek").
    if (route === "GET /groups/{id}/assignment" || route === "GET /groups/{id}/assignment/{giver}") {
      const giverIdx = event.pathParameters?.giver !== undefined
        ? Number(event.pathParameters.giver)
        : group.members.find((m) => m.email === email)?.idx;
      const giver = group.members.find((m) => m.idx === giverIdx);
      if (!giver) return json(404, { error: "no such member" });
      const z = await authorize(email, "ReadAssignment", { type: "Assignment", giverIdx }, group);
      if (z.decision !== "ALLOW")
        return json(403, { error: "Denied by Cedar policy", decision: z.decision, determiningPolicies: z.policies,
          explanation: "Amazon Verified Permissions evaluated the request. Only the giver may read an assignment." });
      if (!giver.active || group.meta.status !== "drawn" || isRunning(group.meta.drawTrace))
        return json(409, { error: "There is no active card for this player right now." });
      const box = group.assignments.find((a) => a.sk === `ASSIGN#${giverIdx}`);
      if (!box) return json(409, { error: "The draw hasn't happened yet." });
      const { recipientIdx } = await unseal(box.box, { groupId: id, giver: giver.email });
      const recip = group.members.find((m) => m.idx === recipientIdx);
      return json(200, { recipient: { name: recip.name, wishlist: recip.wishlist ?? [] }, budget: group.meta.budget,
        currency: group.meta.currency ?? "INR", exchangeDate: group.meta.exchangeDate, cedar: z });
    }

    if (route === "POST /groups/{id}/dropout") {
      const z = await authorize(email, "MarkDropout", { type: "Group" }, group);
      if (z.decision !== "ALLOW") return json(403, { error: "Only the organiser can record a dropout", cedar: z });
      if (isRunning(group.meta.drawTrace)) return json(409, { error: "Wait for the draw to finish." });
      const x = Number(body.member);
      const active = group.members.filter((m) => m.active !== false).map((m) => m.idx);
      if (!active.includes(x)) return json(400, { error: "not an active member" });
      if (active.length <= 3) return json(400, { error: "Need at least 3 people left." });
      if (group.meta.status !== "drawn") {
        await update({ Key: { pk: `GROUP#${id}`, sk: group.members.find((m) => m.idx === x).sk }, UpdateExpression: "SET active = :f", ExpressionAttributeValues: { ":f": false } });
        return json(200, { method: "removed-before-draw", changed: 0 });
      }
      // Decrypt inside Lambda only; no human sees the plaintext.
      const f = {};
      for (const a of group.assignments) {
        const gi = Number(a.sk.split("#")[1]);
        if (!active.includes(gi)) continue;
        const giver = group.members.find((m) => m.idx === gi);
        f[gi] = (await unseal(a.box, { groupId: id, giver: giver.email })).recipientIdx;
      }
      const excl = group.meta.exclusions ?? [];
      const repaired = dropout(f, active, x, excl);
      if (!repaired) return json(409, { error: "No local repair possible; run a fresh draw." });
      // Lean re-checks the repaired draw on the remaining people.
      const rem = active.filter((i) => i !== x), k = new Map(rem.map((p, j) => [p, j]));
      const lean = leanCheckDraw(rem.map((p) => k.get(repaired.f[p])),
        excl.filter(([a, b]) => k.has(a) && k.has(b)).map(([a, b]) => [k.get(a), k.get(b)]));
      if (lean.valid !== true) return json(500, { error: "Lean rejected the repair" });
      const changed = rem.filter((p) => repaired.f[p] !== f[p]);
      const items = [];
      for (const p of changed) {
        const giver = group.members.find((m) => m.idx === p);
        items.push({ pk: `GROUP#${id}`, sk: `ASSIGN#${p}`, version: (group.meta.drawVersion ?? 1) + 1,
          box: await seal({ recipientIdx: repaired.f[p] }, { groupId: id, giver: giver.email }) });
      }
      await batchPut(items);
      const xm = group.members.find((m) => m.idx === x);
      await update({ Key: { pk: `GROUP#${id}`, sk: xm.sk }, UpdateExpression: "SET active = :f", ExpressionAttributeValues: { ":f": false } });
      const lastRepair = { dropout: xm.name, method: repaired.method, changed: changed.length, leanVerified: true,
        theorem: repaired.method === "splice" ? "Santa.Dropout.splice_valid" : "Santa.check_iff", at: new Date().toISOString() };
      await update({ Key: { pk: `GROUP#${id}`, sk: "META" }, UpdateExpression: "SET lastRepair = :r", ExpressionAttributeValues: { ":r": lastRepair } });
      return json(200, lastRepair);
    }

    return json(404, { error: `no route ${route}` });
  } catch (e) {
    console.error("Request failed", route, e.name);
    return json(500, { error: "Could not complete this request. Check the group before trying again." });
  }
};
