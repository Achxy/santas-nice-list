import { useEffect, useState } from "react";
import PlayerSprite from "./PlayerSprite.jsx";

const stages = [
  {
    key: "access",
    name: "Authorise",
    icon: "permissions",
    title: "Can you start this draw?",
    text: "API Gateway checks your Cognito sign-in. Amazon Verified Permissions checks the organiser’s role before Lambda starts the workflow.",
  },
  {
    key: "feasibility",
    name: "Check rules",
    icon: "steps",
    title: "Is there a match for everyone?",
    text: "Step Functions asks Lambda to read the group and check that every set of givers has enough possible recipients.",
  },
  {
    key: "sample",
    name: "Shuffle",
    icon: "node",
    title: "Pick a secret shuffle.",
    text: "Lambda uses secure randomness to pick a draw that fits the rules. AWS KMS encrypts the whole draw before it travels to the next step.",
  },
  {
    key: "verify",
    name: "Verify",
    icon: "lean",
    title: "Check the draw in Lean.",
    text: "Lambda decrypts the shuffle and runs the Lean checker. Each player must give and receive once, with no self-gifts or forbidden pairs.",
  },
  {
    key: "seal",
    name: "Seal cards",
    icon: "kms",
    title: "One envelope per giver.",
    text: "KMS encrypts each card with its giver’s identity in the encryption context. Lambda saves the sealed cards and the draw fingerprint in DynamoDB.",
  },
];
// DynamoDB maps do not preserve execution order. Show the measured totals
// in workflow order, including the extra KMS encryption for the secret salt.
const operations = {
  getGroup: ["dynamo", "Read group"],
  hallViolator: ["node", "Test rules"],
  leanCheckImpossible: ["lean", "Verify conflict"],
  draw: ["node", "Shuffle"],
  unseal: ["kms", "Decrypt"],
  seal: ["kms", "Encrypt"],
  leanCheckDraw: ["lean", "Check draw"],
  batchPut: ["dynamo", "Save cards"],
  update: ["dynamo", "Save result"],
};
const path = [
  ["browser", "api", "lambda", "permissions", "steps"],
  ["steps", "lambda", "dynamo", "node"],
  ["steps", "lambda", "node", "kms"],
  ["steps", "lambda", "kms", "lean"],
  ["steps", "lambda", "kms", "dynamo"],
];
const labels = {
  browser: "Browser",
  api: "API Gateway",
  permissions: "Verified Permissions",
  steps: "Step Functions",
  lambda: "Lambda",
  node: "Node.js",
  lean: "Lean 4",
  kms: "AWS KMS",
  dynamo: "DynamoDB",
};
const time = (ms) => (ms === 0 ? "<1 ms" : ms + " ms");
function Service({ icon }) {
  return (
    <img
      className={"service service-" + icon}
      alt=""
      src={"/assets/pixel/aws/" + icon + ".svg"}
    />
  );
}

export default function DrawJourney({ group: g, sending, replayOnFinish }) {
  const trace = g?.drawTrace;
  const live = sending || trace?.status === "running";
  const [selection, select] = useState(null);
  const [replay, play] = useState(null);
  useEffect(() => {
    if (replayOnFinish && !live) play(0);
  }, [replayOnFinish, live]);
  const latest = stages.findLastIndex((s) => trace?.stages[s.key]);
  const step = replay ?? selection ?? (live || trace ? Math.max(0, latest) : 0);
  const chosen = stages[step];
  const data = (s) =>
    s.key === "access" && trace
      ? { ms: trace.accessMs, status: "complete" }
      : trace?.stages[s.key];
  const phase = data(chosen);
  const blocked = phase?.status === "impossible";
  const calls = Object.keys(operations).filter((key) => phase?.calls?.[key]);
  const sealedCount = step === 4 && trace?.status === "drawn" && g?.drawInfo?.n;
  const route = blocked ? [...path[1], "lean"] : path[step];
  const recorded = trace && !live;
  const playing =
    !g ||
    (live && phase?.status === "running") ||
    (sending && step === 0) ||
    (recorded && !!phase);
  useEffect(() => {
    if (replay === null) return;
    const timer = setTimeout(() => {
      if (replay >= latest) {
        select(replay);
        play(null);
      } else play(replay + 1);
    }, 4500);
    return () => clearTimeout(timer);
  }, [replay, latest]);
  const state =
    replay !== null
      ? "Replay · " + (step + 1) + " of " + (latest + 1)
      : live
        ? "Running"
        : trace?.status === "drawn"
          ? "Completed"
          : trace?.status === "interrupted"
            ? "Interrupted"
            : trace?.status === "impossible"
              ? "Stopped at rules"
              : trace?.status === "failed"
                ? "Stopped"
                : "How it works";
  return (
    <section className="ex-panel journey">
      <div className="journey-heading">
        <h2>
          <img alt="AWS" src="/assets/aws/aws.svg" width="52" /> Draw journey
        </h2>
        <span aria-live="polite">
          {state}
          {trace?.finishedAt &&
            " · " + time(trace.finishedAt - trace.startedAt)}
        </span>
      </div>
      <p>
        {live
          ? "Following this draw on AWS. Only timings and operation counts appear here."
          : recorded
            ? "Explore the recorded steps. Replaying them leaves every card untouched."
            : "Choose a step to see how your group’s rules travel through AWS."}
      </p>
      <div className="journey-steps" aria-label="Draw stages">
        {stages.map((s, i) => {
          const d = data(s);
          return (
            <button
              type="button"
              key={s.key}
              aria-pressed={step === i}
              onClick={() => {
                play(null);
                select(i);
              }}
            >
              <Service icon={s.icon} />
              <b>
                {i + 1}. {s.name}
              </b>
              <small>
                {d?.status === "failed"
                  ? "Failed"
                  : d?.status === "running"
                    ? live
                      ? "Working…"
                      : "Unfinished"
                    : d
                      ? (d.status === "complete" ? "✓ " : "") + time(d.ms)
                      : live
                        ? "Waiting"
                        : recorded
                          ? "No timing"
                          : ""}
              </small>
            </button>
          );
        })}
      </div>
      <div className="journey-detail" key={step}>
        <div className={"journey-route" + (playing ? " travelling" : "")}>
          {route.map((icon, i) => (
            <div key={icon} className="journey-stop" style={{ "--hop": i }}>
              {icon === "browser" ? (
                <PlayerSprite
                  size={48}
                  index={
                    g?.members.find((m) => m.email === g.organizer)?.idx ?? 0
                  }
                />
              ) : (
                <Service icon={icon} />
              )}
              <span>{labels[icon]}</span>
            </div>
          ))}
        </div>
        <h3>{chosen.title}</h3>
        <p>
          {blocked
            ? "The rules leave too few recipients. Lean checks the conflict, and the workflow stops here."
            : chosen.text}
        </p>
        {phase?.status === "complete" &&
          step === 2 &&
          trace.status === "drawn" &&
          g.drawInfo && (
            <p>
              {g.drawInfo.method === "rejection-sampling"
                ? "Valid shuffle found in " +
                  g.drawInfo.attempts +
                  " attempt" +
                  (g.drawInfo.attempts === 1 ? "" : "s") +
                  "."
                : "A randomised matching resolved the remaining constraints."}
            </p>
          )}
        {sealedCount > 0 && (
          <p>
            {sealedCount} cards and one secret salt account for{" "}
            {sealedCount + 1} KMS encryptions. The salt keeps the fingerprint
            from revealing the pairings.
          </p>
        )}
        {phase && (
          <ul>
            {step === 0 && (
              <li>
                <Service icon="permissions" />
                RunDraw · allowed <code>{time(phase.ms)}</code>
              </li>
            )}
            {calls.map((key) => {
              const op = phase.calls[key];
              return (
                <li key={key}>
                  <Service icon={operations[key][0]} />
                  {operations[key][1]} {op.count > 1 ? "× " + op.count : ""}
                  <code>{time(op.ms)}</code>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div className="journey-controls">
        {recorded && latest > 0 && (
          <button
            className="ex-link"
            onClick={() => {
              select(replay);
              play(replay === null ? 0 : null);
            }}
          >
            {replay === null ? "▶ Replay steps" : "Ⅱ Pause replay"}
          </button>
        )}
        {live && selection !== null && (
          <button className="ex-link" onClick={() => select(null)}>
            Follow live
          </button>
        )}
        <button
          className="ex-link"
          onClick={() => {
            play(null);
            select((step + 1) % stages.length);
          }}
        >
          {step === 4 ? "Back to start" : "Next step"} →
        </button>
      </div>
    </section>
  );
}
