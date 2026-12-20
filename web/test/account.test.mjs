import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  api, confirmSignUp, demo, demoLogin, judgeSession, realSession, resendConfirmationCode,
  session, signIn, signOut, signUp, usePersona,
} from "../src/api.js";

const config = { region: "test", userPoolClientId: "client", apiUrl: "https://api.invalid" };
const inbox = "person@example.org";
const password = "test-only-password";
const auth = (id, refresh) => ({
  AuthenticationResult: { IdToken: id, RefreshToken: refresh, ExpiresIn: 3600 },
});
const seats = () => [0, 1, 2].map((i) => ({
  name: "Player " + i, email: `judge-test-${i}@demo.sorted.invalid`,
  idToken: "seat" + i, refresh: "refresh" + i, exp: Date.now() + 600000,
}));

let calls, responses, saved;
beforeEach(() => {
  saved = new Map();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (k) => saved.get(k) ?? null,
    setItem: (k, v) => saved.set(k, String(v)),
    removeItem: (k) => saved.delete(k),
  } });
  globalThis.location = { href: "https://app.invalid/#/app", hash: "#/app" };
  calls = [];
  responses = [];
  globalThis.fetch = async (url, { headers, body, signal }) => {
    if (url === "/config.json") return Response.json(config);
    const op = headers["x-amz-target"]?.split(".").pop() || url.slice(config.apiUrl.length);
    calls.push({ op, payload: body && JSON.parse(body), auth: headers.authorization, signal });
    assert.ok(responses.length, "Unexpected call to " + op);
    const data = await responses.shift();
    return Response.json(data, { status: data.__type ? 400 : 200 });
  };
});

test("registration waits for the email code, supports retry and never stores a password or code", async () => {
  responses.push({ UserConfirmed: false }, { __type: "aws#CodeMismatchException" }, {}, {}, auth("personal", "real-refresh"));
  assert.deepEqual(await signUp(" Person@Example.org ", password, "Person"), { needsConfirmation: true });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].payload.Username, inbox);
  assert.equal(calls[0].payload.ClientId, config.userPoolClientId);
  await assert.rejects(confirmSignUp(inbox, "012345"), { code: "CodeMismatchException" });
  await resendConfirmationCode(inbox);
  await confirmSignUp(inbox, " 054321 ");
  assert.equal(calls[3].payload.ConfirmationCode, "054321");
  assert.equal(saved.size, 0);
  await signIn(inbox, password);
  assert.deepEqual(calls.map((c) => c.op), ["SignUp", "ConfirmSignUp", "ResendConfirmationCode", "ConfirmSignUp", "InitiateAuth"]);
  assert.equal(session().email, inbox);
  assert.ok(!saved.get("santa.session").includes(password));
  assert.ok(!saved.get("santa.session").includes("054321"));
});

test("unconfirmed users can return to verification, raw provider errors remain private", async () => {
  responses.push({ __type: "UserNotConfirmedException", message: "sensitive" }, { __type: "ExpiredCodeException" });
  await assert.rejects(signIn(inbox, password), (e) => e.code === "UserNotConfirmedException" && !e.message.includes("sensitive"));
  await assert.rejects(confirmSignUp(inbox, "123456"), { code: "ExpiredCodeException" });
  await assert.rejects(signIn(seats()[0].email, password), /own email/);
  assert.equal(session(), null);
});

test("judge seats persist independently and only authorise their own exact group", async () => {
  responses.push(auth("personal", "personal-refresh"), { groupId: "test", personas: seats() }, {}, {}, {}, {});
  const personal = await signIn(inbox, password);
  assert.equal(await demoLogin({}), "test");
  assert.equal(calls[1].auth, undefined);
  location.hash = "#/app/g/test";
  assert.equal(session().idToken, "seat0");
  usePersona(1);
  await api("GET", "/groups/test");
  await api("GET", "/groups/test/assignment");
  location.hash = "#/app/new";
  assert.deepEqual(session(), personal);
  await api("POST", "/groups", { name: "New" });
  await api("GET", "/groups/test-other");
  assert.deepEqual(calls.slice(2).map((c) => c.auth), ["seat1", "seat1", "personal", "personal"]);
  signOut();
  assert.equal(realSession(), null);
  assert.equal((await api("POST", "/groups", {})).status, 401);
  assert.equal(judgeSession().idToken, "seat1");
  responses.push(auth("personal2", "personal-refresh2"));
  await signIn(inbox, password);
  location.hash = "#/app/g/test";
  signOut();
  assert.equal(demo(), null);
  assert.equal(realSession().idToken, "personal2");
});

test("a legacy mirrored seat is moved out of personal storage", async () => {
  const personas = seats();
  localStorage.setItem("santa.demo", JSON.stringify({ groupId: "test", personas }));
  localStorage.setItem("santa.session", JSON.stringify({ ...personas[2], exp: Date.now() + 800000, idToken: "new" }));
  assert.equal(session(), null);
  assert.equal(saved.has("santa.session"), false);
  assert.equal(judgeSession().idToken, "new");
  assert.equal(saved.get("santa.persona"), "2");
  assert.equal((await api("GET", "/me/groups")).status, 401);
  assert.equal(calls.length, 0);
});

test("refresh updates only the active seat, propagates abort, and personal expiry stays separate", async () => {
  const personas = seats();
  personas[1].exp = 1;
  localStorage.setItem("santa.demo", JSON.stringify({ groupId: "test", personas }));
  localStorage.setItem("santa.session", JSON.stringify({ email: inbox, idToken: "account", refresh: "real-refresh", exp: 1 }));
  usePersona(1);
  const controller = new AbortController();
  responses.push(auth("updated"), {}, { __type: "NotAuthorizedException" });
  await api("GET", "/groups/test", undefined, { signal: controller.signal });
  assert.equal(calls[0].payload.AuthParameters.REFRESH_TOKEN, "refresh1");
  assert.equal(calls[1].auth, "updated");
  assert.ok(calls.every((c) => c.signal === controller.signal));
  assert.equal(demo().personas[0].idToken, "seat0");
  assert.equal(realSession().idToken, "account");
  assert.equal((await api("GET", "/me/groups")).status, 401);
  assert.equal(realSession(), null);
  assert.equal(judgeSession().idToken, "updated");
  controller.abort();
  await assert.rejects(api("GET", "/groups/test", undefined, { signal: controller.signal }), { name: "AbortError" });
});

test("delayed refresh cannot resurrect a signed-out session", async () => {
  localStorage.setItem("santa.session", JSON.stringify({ email: inbox, idToken: "account", refresh: "real-refresh", exp: 1 }));
  const delayed = Promise.withResolvers();
  responses.push(delayed.promise);
  const request = api("GET", "/me/groups");
  signOut();
  delayed.resolve(auth("new"));
  assert.equal((await request).status, 401);
  assert.equal(realSession(), null);
});

test("a refresh racing a seat switch cannot make the request as a different person", async () => {
  const personas = seats();
  personas[0].exp = 1;
  localStorage.setItem("santa.demo", JSON.stringify({ groupId: "test", personas }));
  const delayed = Promise.withResolvers();
  responses.push(delayed.promise);
  const request = api("GET", "/groups/test/assignment");
  usePersona(2);
  delayed.resolve(auth("new"));
  assert.equal((await request).status, 401);
  assert.equal(judgeSession().idToken, "seat2");
  assert.deepEqual(demo().personas, personas);
});
