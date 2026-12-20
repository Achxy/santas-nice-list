// Only operation names, counts and times cross the boundary. Never record SDK
// arguments, results or errors, which can contain private assignment data.
import { randomUUID } from "node:crypto";
import { update } from "./common.mjs";

const key = id => ({ pk: "GROUP#" + id, sk: "META" });
const phases = ["feasibility", "sample", "verify", "seal"];
export function isRunning(trace) {
  return trace?.status === "running" && trace.expiresAt > Date.now();
}

// One current run per group. The lease outlasts all four Lambda timeouts and
// lets the organiser recover if the synchronous request is interrupted.
export async function runDraw(id, accessMs, invoke) {
  const startedAt = Date.now();
  const run = {
    id: randomUUID(), status: "running", startedAt, expiresAt: startedAt + 150000,
    accessMs, stages: {},
  };
  try {
    await update({
      Key: key(id),
      UpdateExpression: "SET drawTrace = :run",
      ConditionExpression: "attribute_exists(pk) AND (attribute_not_exists(drawTrace) OR drawTrace.#s <> :busy OR drawTrace.expiresAt <= :now)",
      ExpressionAttributeNames: { "#s": "status" },
      ExpressionAttributeValues: { ":run": run, ":busy": "running", ":now": startedAt },
    });
  } catch (e) {
    if (e.name === "ConditionalCheckFailedException")
      return { code: 409, data: { error: "A draw is already running. Follow its progress below." } };
    throw e;
  }

  // With an ambiguous transport error, leave the lease in place. A synchronous
  // Express execution can still be running after the caller disconnects.
  const result = await invoke();
  const data = result.status === "SUCCEEDED" ? JSON.parse(result.output) : null;
  const status = data?.status === "drawn" || data?.status === "impossible" ? data.status : "failed";
  const finished = await update({
    Key: key(id),
    UpdateExpression: "SET drawTrace.#s = :status, drawTrace.finishedAt = :now",
    ConditionExpression: "drawTrace.#id = :run",
    ExpressionAttributeNames: { "#s": "status", "#id": "id" },
    ExpressionAttributeValues: { ":run": run.id, ":status": status, ":now": Date.now() },
    ReturnValues: "ALL_NEW",
  });
  const drawTrace = finished.Attributes.drawTrace;
  if (status === "failed")
    return { code: 500, data: { error: "The workflow stopped. Check the last reported step before retrying.", drawTrace } };
  return { code: 200, data: { ...data, executionArn: result.executionArn, drawTrace } };
}

function meter(operations, calls) {
  return Object.fromEntries(Object.entries(operations).map(([name, fn]) => {
    const timed = (...args) => {
      const start = performance.now();
      const record = () => {
        const call = calls[name] ??= { count: 0, ms: 0 };
        call.count++;
        call.ms += Math.round(performance.now() - start);
      };
      try {
        const value = fn(...args);
        if (value?.then) return value.finally(record);
        record();
        return value;
      } catch (error) {
        record();
        throw error;
      }
    };
    return [name, timed];
  }));
}

export async function runStage(event, operations, perform) {
  const { step, groupId } = event;
  if (!phases.includes(step)) throw Error("Unknown draw stage");
  const stage = { startedAt: Date.now(), status: "running", calls: {} };
  const save = runId => update({
    Key: key(groupId),
    UpdateExpression: "SET drawTrace.stages.#step = :phase",
    ConditionExpression: "drawTrace.#s = :running AND " + (runId ? "drawTrace.#id = :id" : "drawTrace.expiresAt > :now"),
    ExpressionAttributeNames: { "#step": step, "#s": "status", ...(runId ? { "#id": "id" } : {}) },
    ExpressionAttributeValues: { ":phase": stage, ":running": "running", ...(runId ? { ":id": runId } : { ":now": Date.now() }) },
    ReturnValues: runId ? "NONE" : "ALL_NEW",
  });
  let runId;
  try {
    const started = await save();
    runId = started.Attributes.drawTrace.id;
  } catch (error) {
    // A legacy execution started before the API rollout has no trace.
    if (error.name === "ConditionalCheckFailedException") return perform(event, operations);
    throw error;
  }
  const start = performance.now();
  try {
    const result = await perform(event, meter(operations, stage.calls));
    stage.status = result.feasible === false ? "impossible" : "complete";
    return result;
  } catch (error) {
    stage.status = "failed";
    throw error;
  } finally {
    stage.ms = Math.round(performance.now() - start);
    // Recording a measurement must never invalidate a completed card write.
    await save(runId).catch(() => console.warn("Draw timing unavailable", step));
  }
}
