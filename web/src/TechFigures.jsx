import { useState } from "react";
import { Button } from "@salt-ds/core";
import { E } from "./Widgets.jsx";
import cedar from "../../docs/img/cedar.svg";

import { papers } from "./Research.jsx";
export { ResearchShelf } from "./Research.jsx";
const snapshot = (name) => `/assets/tech/papers/${name}.png`;
const aws = (name) => `/assets/aws/${name}.svg`;
const lean = "/assets/tech/lean.svg";
const node = "/assets/tech/nodejs.svg";

export const sectionArt = {
  overview: E("wrapped_gift"), pipeline: aws("AWSStepFunctions"), sampling: E("balance_scale"),
  impossible: E("puzzle_piece"), lean, trust: node, testing: E("detective"), dropout: E("airplane"),
  sealing: aws("AWSKeyManagementService"), cedar, analysis: aws("AmazonVerifiedPermissions"),
  commit: E("locked_with_key"), data: aws("AmazonDynamoDB"), judge: aws("AmazonCognito"), reading: "/assets/tech/books.png",
};

export function PaperStack() {
  return (
    <a className="paper-stack" href={papers.santa[2] + "#page=4"} target="_blank" rel="noreferrer" aria-label="Open The Secret Santa problem, figure 1 on page 4 (PDF)">
      <img className="paper-top" src={snapshot("santa")} alt="" />
      <img className="paper-figure" src={snapshot("cycles")} alt="Four people and the possible cycles of gifts between them" />
      <img className="paper-gift" src={E("wrapped_gift")} alt="" />
      <span>Liberti &amp; Raimondi · Fig. 1 ↗</span>
    </a>
  );
}

export function PaperFigure({ paper, image, page, number, alt, children }) {
  const [title, authors, url] = papers[paper];
  return (
    <figure className="paper-detail">
      <a href={url + "#page=" + page} target="_blank" rel="noreferrer"><img src={snapshot(image)} alt={alt} loading="lazy" /></a>
      <figcaption>
        <small>{authors} · Fig. {number}</small>
        {children}
        <a href={url + "#page=" + page} target="_blank" rel="noreferrer">{title} · p. {page} ↗</a>
      </figcaption>
    </figure>
  );
}

const services = {
  app: [["/assets/tech/react.svg", "React"], [aws("AmazonCognito"), "Cognito"], [aws("AmazonAPIGateway"), "API Gateway"], [aws("AWSLambda"), "Lambda"], [aws("AWSStepFunctions"), "Step Functions"]],
  check: [[node, "JavaScript search"], [lean, "Lean checker"], [aws("AWSKeyManagementService"), "KMS"], [aws("AmazonDynamoDB"), "DynamoDB"]],
  read: [[E("envelope"), "Sealed card"], [aws("AmazonVerifiedPermissions"), "Cedar allows"], [aws("AWSKeyManagementService"), "KMS decrypts"], [E("love_letter"), "Recipient"]],
};

export function ServiceFlow({ flow, label }) {
  return (
    <ol className="service-flow" aria-label={label}>
      {services[flow].map(([src, name]) => <li key={name}><img loading="lazy" src={src} alt="" />{name}</li>)}
    </ol>
  );
}

export function TestResults({ results }) {
  const share = results.drawsVerified / results.instances;
  return (
    <figure className="test-results">
      <figcaption>One test run · {results.checkerAgreement.toLocaleString("en-US")} of {results.instances.toLocaleString("en-US")} checker decisions agreed</figcaption>
      <div aria-hidden="true"><span style={{ width: `${share * 100}%` }} /></div>
      <small>{results.drawsVerified.toLocaleString("en-US")} valid draws</small>
      <small>{results.impossibilityCertificatesVerified} impossible groups</small>
    </figure>
  );
}

const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

export function FingerprintDemo() {
  const [samples, setSamples] = useState([]);
  async function sample() {
    const pairs = [["Asha", "Kabir"], ["Kabir", "Diya"], ["Diya", "Asha"]];
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    const input = new TextEncoder().encode(JSON.stringify(pairs) + salt);
    const hash = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", input)));
    setSamples((previous) => [hash, ...previous].slice(0, 2));
  }
  if (!globalThis.crypto?.subtle) return null;
  return (
    <figure className="fingerprint-demo">
      <img src={E("key")} width="54" alt="" loading="lazy" />
      <figcaption>Try the same three gifts with a new random salt. This example runs in your browser.</figcaption>
      <Button appearance="bordered" onClick={sample}>{samples.length ? "Change the salt" : "Make a fingerprint"}</Button>
      <div aria-live="polite">
        {samples.map((hash, i) => <div key={hash}><small>{i ? "Previous" : "Current"}</small><code>{hash}</code></div>)}
      </div>
    </figure>
  );
}
