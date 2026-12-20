import "./draw-workflow.css";

const stages = [
  ["CheckFeasible", "/assets/aws/AWSStepFunctions.svg", "Hall’s condition holds", "Build the allowed-pairs matrix and test Hall’s condition. If it fails, Lean checks the certificate."],
  ["Sample", "/assets/tech/nodejs.svg", "Secure shuffle · 1 attempt", "Shuffle with Node’s crypto.randomInt. KMS encrypts the candidate before it leaves Lambda."],
  ["LeanVerify", "/assets/tech/lean.svg", "Santa.check_iff", "Run santa-check in Lambda. A rejected draw stops the workflow."],
  ["Seal", "/assets/aws/AWSKeyManagementService.svg", "5 cards sealed with AWS KMS", "Seal each assignment separately, store it in DynamoDB and publish the draw fingerprint."],
];

export function LeanMark() {
  return <span className="lean-mark"><img src="/assets/tech/lean.svg" width="60" alt="Lean" /> verified</span>;
}

export function DrawWorkflow({ descriptions, detailed = false, progress = 4, failed = false }) {
  return (
    <ol className="draw-flow" aria-label="Draw workflow">
      {stages.map(([name, src, sample, explanation], i) => {
        const state = failed ? (i === 0 ? "Stopped" : "Skipped") : i < progress ? "Complete" : i === progress ? "Running" : "Waiting";
        return (
          <li key={name} data-state={state}>
            <img loading="lazy" src={src} alt="" />
            <div><strong>{name}</strong><span>{descriptions?.[i] ?? (detailed ? explanation : sample)}</span></div>
            <span className="flow-status" role="img" aria-label={state} title={state}>
              {state === "Complete" ? "✓" : state === "Stopped" ? "!" : state === "Skipped" ? "–" : i + 1}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
