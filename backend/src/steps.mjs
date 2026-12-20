// AWS Step Functions tasks for the draw: Feasibility → Sample → LeanVerify → Seal.
// The plaintext draw never travels between steps: it is KMS-sealed in flight.
import { createHash, randomBytes } from "node:crypto";
import { getGroup, seal, unseal, update, batchPut } from "./common.mjs";
import { draw, allowedMatrix, hallViolator } from "./engine.mjs";
import { leanCheckDraw, leanCheckImpossible } from "./lean.mjs";

import { runStage } from "./draw-trace.mjs";
const inflightCtx = (id) => ({ groupId: id, purpose: "draw-in-flight" });

async function load(groupId, getGroup) {
  const g = await getGroup(groupId);
  const active = g.members.filter((m) => m.active !== false);
  const index = new Map(active.map((m, k) => [m.idx, k]));
  const forbidden = (g.meta.exclusions ?? [])
    .filter(([a, b]) => index.has(a) && index.has(b))
    .map(([a, b]) => [index.get(a), index.get(b)]);
  return { g, active, forbidden };
}

const operations = { getGroup, draw, hallViolator, seal, unseal, leanCheckDraw, leanCheckImpossible, batchPut, update };
export const handler = event => runStage(event, operations, perform);

async function perform(event, { getGroup, draw, hallViolator, seal, unseal, leanCheckDraw, leanCheckImpossible, batchPut, update }) {
  const { step, groupId } = event;
  if (step === "feasibility") {
    const { active, forbidden } = await load(groupId, getGroup);
    const v = hallViolator(allowedMatrix(active.length, forbidden));
    if (!v) return { ...event, feasible: true, n: active.length };
    const lean = leanCheckImpossible(active.length, v.givers, forbidden);
    const cert = {
      givers: v.givers.map((k) => active[k].name),
      recipients: v.recipients.map((k) => active[k].name),
      leanVerified: lean.impossible === true, theorem: lean.theorem,
    };
    await update({ Key: { pk: `GROUP#${groupId}`, sk: "META" }, UpdateExpression: "SET #s = :s, impossible = :c",
      ExpressionAttributeNames: { "#s": "status" }, ExpressionAttributeValues: { ":s": "impossible", ":c": cert } });
    return { ...event, feasible: false, certificate: cert };
  }
  if (step === "sample") {
    const { active, forbidden } = await load(groupId, getGroup);
    const r = draw(active.length, forbidden);
    const sealed = await seal(r.f, inflightCtx(groupId));
    return { ...event, sealed, method: r.method, attempts: r.attempts };
  }
  if (step === "verify") {
    const { forbidden } = await load(groupId, getGroup);
    const f = await unseal(event.sealed, inflightCtx(groupId));
    const lean = leanCheckDraw(f, forbidden);
    if (lean.valid !== true) throw new Error("LeanRejected");
    return { ...event, leanVerified: true, theorem: lean.theorem, cycles: [] }; // cycle shape stays private
  }
  if (step === "seal") {
    const { g, active } = await load(groupId, getGroup);
    const f = await unseal(event.sealed, inflightCtx(groupId));
    const salt = randomBytes(16).toString("hex");
    const pairs = active.map((m, k) => [m.email, active[f[k]].email]);
    const commitment = createHash("sha256").update(JSON.stringify(pairs) + salt).digest("hex");
    const version = (g.meta.drawVersion ?? 0) + 1;
    const items = [];
    for (let k = 0; k < active.length; k++) {
      const giver = active[k], recip = active[f[k]];
      items.push({ pk: `GROUP#${groupId}`, sk: `ASSIGN#${giver.idx}`, version,
        box: await seal({ recipientIdx: recip.idx }, { groupId, giver: giver.email }) });
    }
    await batchPut(items);
    const sealedSalt = await seal({ salt }, { groupId, purpose: "commitment-salt" });
    await update({ Key: { pk: `GROUP#${groupId}`, sk: "META" },
      UpdateExpression: "SET #s = :s, commitment = :c, sealedSalt = :ss, drawVersion = :v, drawInfo = :d REMOVE impossible, lastRepair",
      ExpressionAttributeNames: { "#s": "status" },
      ExpressionAttributeValues: { ":s": "drawn", ":c": commitment, ":ss": sealedSalt, ":v": version,
        ":d": { method: event.method, attempts: event.attempts, leanVerified: event.leanVerified, theorem: event.theorem,
                at: new Date().toISOString(), n: active.length } } });
    return { groupId, status: "drawn", commitment, method: event.method, attempts: event.attempts, leanVerified: true };
  }
  throw new Error("unknown step " + step);
};
