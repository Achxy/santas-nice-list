// node --test backend/test/draw-trace.test.mjs (Node 22.15+)
// Exercise real handlers, SDK adapters and search logic without AWS or the Linux checker.
import { strict as assert } from "node:assert";
import { registerHooks } from "node:module";
import { before, beforeEach, test } from "node:test";
import { inspect } from "node:util";
import { handler as preSignUp } from "../src/presignup.mjs";

let api, stage, runDraw, runStage;
let meta, members, cards, vault, executions, failure, onStart, commands;

// Redirect only the external SDK and native checker boundary while loading handlers.
// Using before() lets this file finish loading before serving as the mock module.
before(async () => {
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier.startsWith("@aws-sdk/") || specifier === "./lean.mjs") {
        return { url: import.meta.url, shortCircuit: true };
      }
      return next(specifier, context);
    },
  });
  try {
    ({ handler: api } = await import("../src/api.mjs"));
    ({ handler: stage } = await import("../src/steps.mjs"));
    ({ runDraw, runStage } = await import("../src/draw-trace.mjs"));
  } finally {
    hooks.deregister();
  }
});

beforeEach(() => {
  members = [0, 1, 2].map(idx => ({
    sk: "MEMBER#00" + idx, idx, active: true, name: "Person " + idx,
    email: "private-" + idx + "@example.org", wishlist: ["private-gift"],
  }));
  meta = { id: "test", sk: "META", status: "open", organizer: members[0].email, exclusions: [] };
  cards = [];
  vault = new Map();
  executions = 0;
  failure = null;
  onStart = null;
  commands = [];
});

class Command { constructor(input) { this.input = input; } }
export class QueryCommand extends Command {}
export class UpdateCommand extends Command {}
export class BatchWriteCommand extends Command {}
export class EncryptCommand extends Command {}
export class DecryptCommand extends Command {}
export class IsAuthorizedCommand extends Command {}
export class StartSyncExecutionCommand extends Command {}
export { Command as AdminCreateUserCommand, Command as AdminSetUserPasswordCommand,
  Command as AdminInitiateAuthCommand, Command as GetCommand, Command as PutCommand };

class Client {
  static from() { return new Client(); }
  async send(command) {
    const p = command.input;
    commands.push(command.constructor.name);
    if (command instanceof IsAuthorizedCommand) return { decision: failure === "denied" ? "DENY" : "ALLOW" };
    if (command instanceof QueryCommand) return { Items: structuredClone([meta, ...members, ...cards]) };
    if (command instanceof UpdateCommand) return updateMeta(p);
    if (command instanceof BatchWriteCommand) {
      cards = Object.values(p.RequestItems).flat().map(item => item.PutRequest.Item);
      return {};
    }
    if (command instanceof EncryptCommand) {
      const token = "private-ciphertext-" + vault.size;
      vault.set(token, p.Plaintext);
      return { CiphertextBlob: Buffer.from(token) };
    }
    if (command instanceof DecryptCommand) {
      if (failure === "kms") throw Error("private-kms-details");
      return { Plaintext: vault.get(p.CiphertextBlob.toString()) };
    }
    if (command instanceof StartSyncExecutionCommand) {
      executions++;
      if (onStart) await onStart();
      return execute(JSON.parse(p.input));
    }
    assert.fail("Unexpected SDK request: " + command.constructor.name);
  }
}
export { Client as SFNClient, Client as DynamoDBClient, Client as DynamoDBDocumentClient,
  Client as KMSClient, Client as VerifiedPermissionsClient, Client as CognitoIdentityProviderClient };

export function leanCheckDraw() {
  if (failure === "checker") throw Error("private-checker-details");
  return { valid: true, theorem: "Santa.check_iff", debug: "private-checker-result" };
}
export function leanCheckImpossible() {
  return { impossible: true, theorem: "Santa.checkHall_sound" };
}

// Model the conditional writes the two Lambdas share. Copy on write/read so a
// missing UpdateCommand cannot be masked by a shared reference in the test.
function updateMeta({ Key, UpdateExpression, ConditionExpression, ExpressionAttributeNames: names,
                      ExpressionAttributeValues: values, ReturnValues }) {
  assert.deepEqual(Key, { pk: "GROUP#test", sk: "META" });
  const trace = meta.drawTrace;
  function condition(ok) {
    if (!ok) throw Object.assign(Error("condition"), { name: "ConditionalCheckFailedException" });
  }
  if (UpdateExpression === "SET drawTrace = :run") {
    assert.match(ConditionExpression, /drawTrace\.expiresAt <= :now/);
    condition(trace?.status !== values[":busy"] || trace.expiresAt <= values[":now"]);
    meta.drawTrace = structuredClone(values[":run"]);
  } else if (values[":phase"]) {
    condition(trace?.status === values[":running"]);
    condition(values[":id"] ? trace.id === values[":id"] : trace.expiresAt > values[":now"]);
    trace.stages[names["#step"]] = structuredClone(values[":phase"]);
  } else if (values[":status"]) {
    assert.match(ConditionExpression, /drawTrace\.#id = :run/);
    condition(trace.id === values[":run"]);
    Object.assign(trace, { status: values[":status"], finishedAt: values[":now"] });
  } else if (values[":s"]) {
    meta.status = values[":s"];
    if (meta.status === "drawn") meta.sealedSalt = values[":ss"];
    else meta.impossible = values[":c"];
  } else assert.fail("Unexpected write: " + UpdateExpression);
  return ReturnValues === "ALL_NEW" ? { Attributes: structuredClone(meta) } : {};
}

// Step Functions Express passes only the fields selected in template.yaml.
async function execute({ groupId }) {
  try {
    const feasible = await stage({ step: "feasibility", groupId });
    let result;
    if (!feasible.feasible) {
      result = { groupId, status: "impossible", certificate: feasible.certificate };
    } else {
      const { sealed, method, attempts } = await stage({ step: "sample", groupId });
      const { theorem, leanVerified, cycles } = await stage({ step: "verify", groupId, sealed, method, attempts });
      result = await stage({ step: "seal", groupId, sealed, method, attempts, theorem, leanVerified, cycles });
    }
    return { status: "SUCCEEDED", output: JSON.stringify(result), executionArn: "test-execution" };
  } catch (error) {
    if (error.code === "ERR_ASSERTION") throw error;
    return { status: "FAILED", cause: error.message, error: "private-failure" };
  }
}

async function request(routeKey = "POST /groups/{id}/draw", claims = { email: meta.organizer, email_verified: "true" }) {
  const response = await api({ routeKey, pathParameters: { id: meta.id },
    requestContext: { authorizer: { jwt: { claims } }, http: { method: routeKey.split(" ")[0] } } });
  return { code: response.statusCode, data: JSON.parse(response.body) };
}

function checkStage(name, status, counts) {
  const phase = meta.drawTrace.stages[name];
  assert.deepEqual(Object.keys(phase).sort(), ["calls", "ms", "startedAt", "status"]);
  assert.equal(phase.status, status);
  assert.ok(phase.startedAt >= meta.drawTrace.startedAt);
  assert.ok(Number.isInteger(phase.ms) && phase.ms >= 0);
  assert.deepEqual(Object.keys(phase.calls).sort(), Object.keys(counts).sort());
  for (const [operation, count] of Object.entries(counts)) {
    const call = phase.calls[operation];
    assert.deepEqual(call, { count, ms: call.ms });
    assert.ok(Number.isInteger(call.ms) && call.ms >= 0);
  }
}

test("the real API and four step handlers publish counters without operation arguments or results", async () => {
  const { code, data } = await request();
  assert.equal(code, 200);
  assert.equal(data.status, "drawn");
  assert.equal(data.executionArn, "test-execution");
  assert.equal(cards.length, 3);
  assert.equal(commands.filter(c => c === "EncryptCommand").length, 5);
  assert.equal(commands.filter(c => c === "DecryptCommand").length, 2);
  assert.deepEqual(data.drawTrace, meta.drawTrace);
  assert.equal(data.drawTrace.status, "drawn");
  assert.ok(data.drawTrace.finishedAt >= data.drawTrace.startedAt);
  assert.ok(data.drawTrace.accessMs >= 0);
  assert.doesNotMatch(JSON.stringify(data), /private-|recipientIdx|sealedSalt|Plaintext|@example/);
  assert.deepEqual(Object.keys(data.drawTrace.stages), ["feasibility", "sample", "verify", "seal"]);
  checkStage("feasibility", "complete", { getGroup: 1, hallViolator: 1 });
  checkStage("sample", "complete", { getGroup: 1, draw: 1, seal: 1 });
  checkStage("verify", "complete", { getGroup: 1, unseal: 1, leanCheckDraw: 1 });
  checkStage("seal", "complete", { getGroup: 1, unseal: 1, seal: 4, batchPut: 1, update: 1 });
  const publicGroup = await request("GET /groups/{id}");
  assert.deepEqual(publicGroup.data.drawTrace, data.drawTrace);
  assert.equal(publicGroup.data.sealedSalt, undefined);
});

test("Hall failure stops before sampling, and names appear in the certificate only", async () => {
  meta.exclusions = [[0, 1], [1, 0]];
  const { code, data } = await request();
  assert.equal(code, 200);
  assert.equal(data.drawTrace.status, "impossible");
  assert.deepEqual(data.certificate.givers, ["Person 0", "Person 1"]);
  assert.deepEqual(data.certificate.recipients, ["Person 2"]);
  assert.deepEqual(Object.keys(data.drawTrace.stages), ["feasibility"]);
  assert.doesNotMatch(JSON.stringify(data.drawTrace), /Person|private-/);
  checkStage("feasibility", "impossible", { getGroup: 1, hallViolator: 1, leanCheckImpossible: 1, update: 1 });
  assert.equal(vault.size, 0);
  assert.equal(cards.length, 0);
});

test("Cedar denial starts neither a lease nor a workflow", async () => {
  failure = "denied";
  assert.equal((await request()).code, 403);
  assert.equal(meta.drawTrace, undefined);
  assert.equal(executions, 0);
});

test("only verified email identities reach the group handlers", async () => {
  const route = "GET /groups/{id}";
  const email = meta.organizer;
  for (const claims of [
    {}, { email }, { email_verified: true }, { email: "  ", email_verified: "true" },
    ...[null, false, "false", 1, "1", "TRUE"].map(email_verified => ({ email, email_verified })),
  ]) {
    assert.equal((await request(route, claims)).code, 401);
  }
  assert.deepEqual(commands, []);
  for (const email_verified of [true, "true"]) {
    assert.equal((await request(route, { email, email_verified })).code, 200);
  }
});

test("a transport failure exposes no private SDK details in the HTTP response, logs or lease", async t => {
  const log = t.mock.method(console, "error", () => {});
  onStart = () => { throw Object.assign(Error("private-transport"), { detail: "private-sdk-input" }); };
  const { code, data } = await request();
  assert.equal(code, 500);
  assert.ok(data.error);
  assert.equal(meta.drawTrace.status, "running");
  const messages = log.mock.calls.map(call => call.arguments);
  assert.doesNotMatch(inspect({ data, messages, trace: meta.drawTrace }, { depth: null }), /private-/);
  assert.equal((await request()).code, 409);
  assert.equal(executions, 1);
});

test("a live draw blocks concurrent draws, card reads and dropouts", async () => {
  meta.status = "drawn";
  onStart = async () => {
    onStart = null;
    assert.equal((await request("GET /groups/{id}")).data.drawTrace.status, "running");
    assert.equal((await request()).code, 409);
    assert.equal((await request("GET /groups/{id}/assignment")).code, 409);
    assert.equal((await request("POST /groups/{id}/dropout")).code, 409);
  };
  assert.equal((await request()).code, 200);
  assert.equal(executions, 1);
});

for (const cause of ["kms", "checker"]) {
  test(cause + " failure counts the failed call, suppresses diagnostics and permits a retry", async () => {
    failure = cause;
    const { code, data } = await request();
    assert.equal(code, 500);
    assert.equal(data.drawTrace.status, "failed");
    assert.doesNotMatch(JSON.stringify(data), /private-|ciphertext|@example/);
    checkStage("verify", "failed", { getGroup: 1, unseal: 1, ...(cause === "checker" ? { leanCheckDraw: 1 } : {}) });
    assert.equal(data.drawTrace.stages.seal, undefined);
    assert.equal(cards.length, 0);
    failure = null;
    assert.equal((await request()).code, 200);
    assert.notEqual(meta.drawTrace.id, data.drawTrace.id);
  });
}

test("an uncertain invocation keeps its lock until expiry, then shows as interrupted", async () => {
  await assert.rejects(runDraw("test", 7, async () => { throw Error("private-transport"); }), /private-transport/);
  assert.equal(meta.drawTrace.accessMs, 7);
  assert.doesNotMatch(JSON.stringify(meta.drawTrace), /private-/);
  assert.equal((await request()).code, 409);
  meta.drawTrace.expiresAt = Date.now() - 1;
  assert.equal((await request("GET /groups/{id}")).data.drawTrace.status, "interrupted");
  assert.equal((await request()).code, 200);
});

test("a stage reports progress before work and keeps its return value out of storage", async () => {
  await runDraw("test", 1, async () => {
    const result = await runStage({ groupId: "test", step: "verify" }, { read: x => x }, (_, ops) => {
      assert.equal(meta.drawTrace.stages.verify.status, "running");
      return { private: ops.read("private-argument") };
    });
    assert.equal(result.private, "private-argument");
    checkStage("verify", "complete", { read: 1 });
    assert.doesNotMatch(JSON.stringify(meta.drawTrace), /private/);
    return { status: "SUCCEEDED", output: '{"status":"drawn"}' };
  });
});

test("late measurements cannot overwrite a later draw or invalidate completed work", async t => {
  const warn = t.mock.method(console, "warn", () => {});
  meta.drawTrace = { id: "first", status: "running", expiresAt: Date.now() + 10000, stages: {} };
  const result = await runStage({ groupId: "test", step: "seal" }, {}, () => {
    meta.drawTrace = { ...meta.drawTrace, id: "next", stages: {} };
    return { status: "drawn" };
  });
  assert.equal(result.status, "drawn");
  assert.deepEqual(meta.drawTrace.stages, {});
  assert.equal(warn.mock.callCount(), 1);
});

test("legacy executions work without a trace, but an unknown stage never runs", async () => {
  assert.equal((await stage({ step: "feasibility", groupId: "test" })).feasible, true);
  assert.equal(meta.drawTrace, undefined);
  await assert.rejects(runStage({ step: "unknown" }, {}, () => assert.fail()), /Unknown draw stage/);
});

test("self-service signup requires email confirmation, admin judge creation is unchanged", async () => {
  const flags = { autoConfirmUser: true, autoVerifyEmail: true };
  const signup = await preSignUp({ triggerSource: "PreSignUp_SignUp", response: { ...flags } });
  assert.deepEqual(signup.response, { autoConfirmUser: false, autoVerifyEmail: false });
  const admin = await preSignUp({ triggerSource: "PreSignUp_AdminCreateUser", response: { ...flags } });
  assert.deepEqual(admin.response, flags);
});
