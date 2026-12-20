import { lazy, Suspense } from "react";
import { researchers } from "./researchers.js";
import "./research.css";
import { Code } from "./Widgets.jsx";
import PaperFlow from "./PaperFlow.jsx";

const PaperEquation = lazy(() => import("./PaperEquation.jsx"));
export const papers = {
  santa: [
    "The Secret Santa problem",
    "Liberti & Raimondi",
    "https://www.lix.polytechnique.fr/~liberti/sesan.pdf",
    "We check that everyone gives and receives one gift",
    "AAIM 2008",
  ],
  zk: [
    "ZK Secret Santa",
    "Chystiakov & Riabov",
    "https://arxiv.org/pdf/2501.06515",
    "We encrypt each card separately",
    "arXiv 2501.06515 · 2025",
  ],
  lean: [
    "A Lean Formalization of Cedar",
    "Bhakti Shah",
    "https://bhaktishh.github.io/papers/popl-24-src-abs.pdf",
    "We prove that only the giver can read a card",
    "POPL Student Research Competition · 2024",
  ],
  vgd: [
    "How We Built Cedar: A Verification-Guided Approach",
    "Disselkoen et al.",
    "https://arxiv.org/pdf/2407.01688",
    "We test our JavaScript checker against Lean",
    "arXiv 2407.01688 · 2024",
  ],
  cedar: [
    "Cedar: A New Language for Expressive, Fast, Safe, and Analyzable Authorization",
    "Cutler et al.",
    "https://arxiv.org/pdf/2403.04651",
    "We block the organiser from opening anyone else’s card",
    "arXiv 2403.04651 · 2024",
  ],
};

const references = {
  santa: [
    2,
    "Equations (1) and (2) · p. 2",
    "Each giver sends one gift and each recipient receives one. In a discrete draw, xᵢⱼ is 1 for a selected gift and 0 otherwise.",
  ],
  zk: [
    1,
    "§2 · Proof relation · p. 1",
    "The paper uses a zero-knowledge proof to keep senders private. The private witness w and public input x must satisfy every constraint together.",
  ],
  lean: [
    2,
    "§4 · isAuthorized · p. 2",
    "Shah’s Lean model allows a request when at least one rule permits it and no rule forbids it.",
  ],
  vgd: [
    4,
    "Property 1 · p. 4",
    "The theorem forbid_trumps_permit says a satisfied forbid always wins. The authors also compare their Lean model with production code using the workflow in Figure 2.",
  ],
  cedar: [
    9,
    "§3.3 · Authorization and slicing · p. 9",
    "Cedar selects policies relevant to a request, evaluates them and checks the effects of the satisfied policies. Here μ is the entity store and σ is the request.",
  ],
};

function SourceExcerpt({ snippet }) {
  const { file, first, last, code } = snippet;
  return (
    <div className="research-source">
      <a
        href={`https://github.com/Achxy/santas-nice-list/blob/main/${file}#L${first}-L${last}`}
        target="_blank"
        rel="noreferrer"
      >
        See source
      </a>
      <Code
        code={code}
        lang={file.endsWith(".cedar") ? "cedar" : "javascript"}
      />
    </div>
  );
}

const connections = {
  santa: [
    "AWSStepFunctions",
    "AWS Step Functions",
    "We build a table of allowed pairs. Each row represents a giver, each column a recipient. We remove self-gifts and any pairs the group has ruled out.",
    "Lambda looks for a set of givers with too few recipients. If it finds one, Lean checks that this shortage makes the draw impossible.",
  ],
  zk: [
    "AWSKeyManagementService",
    "AWS Key Management Service",
    "Sorted shares the privacy goal. We use a trusted Lambda function and KMS for encryption. We don’t implement the paper’s zero-knowledge protocol.",
    "Lambda sends the group ID and giver’s email to KMS with the recipient’s ID. Opening the card requires the same group and giver.",
  ],
  lean: [
    "AmazonVerifiedPermissions",
    "Amazon Verified Permissions",
    "Verified Permissions enforces these Cedar rules. We used Cedar Analysis to compare them with the specification that only a card’s giver may read it.",
  ],
  vgd: [
    "AWSLambda",
    "AWS Lambda",
    "We adapted the test in Figure 2. A local test gives JavaScript and Lean the same random assignment and fails if their verdicts differ.",
    "Lambda runs the same Lean checker on the real draw. A rejection stops the workflow before anyone receives a card.",
  ],
  cedar: [
    "AmazonCognito",
    "Amazon Cognito + Verified Permissions",
    "API Gateway checks the player’s Cognito token. Lambda then asks Verified Permissions whether that player can read the requested card.",
    "When the organiser asks for someone else’s card, Lambda returns HTTP 403 with the policy that denied access. The card stays encrypted.",
  ],
};

function Paper({ id }) {
  const [title, , url, headline, publication] = papers[id];
  const [page, section, meaning] = references[id];
  const [snippet, more] = __RESEARCH_EXCERPTS__[id];
  const [icon, service, application, followUp] = connections[id];
  return (
    <article className="paper-entry">
      <div className="paper-heading">
        <h3>{headline}</h3>
        <div className="paper-publication">
          <a href={url} target="_blank" rel="noreferrer">
            {title} ↗
          </a>
          <small>{publication}</small>
        </div>
        <div className="paper-credits">
          {researchers[id].map(({ name, org, logo, src, source, credit }) => (
            <a
              key={name}
              href={source}
              target="_blank"
              rel="noreferrer"
              title={credit}
            >
              <img loading="lazy" src={src} alt="" />
              <span>
                {name}
                <small>
                  <img className="org-logo" src={logo} alt="" loading="lazy" />
                  {org}
                </small>
              </span>
            </a>
          ))}
        </div>
      </div>
      <div className="study-columns">
        <div className="study-reading">
          <a href={url + "#page=" + page} target="_blank" rel="noreferrer">
            {section} ↗
          </a>
          <p>{meaning}</p>
          <Suspense fallback={null}>
            <PaperEquation id={id} />
          </Suspense>
          <PaperFlow id={id} />
        </div>
        <div className="study-snippets">
          <div className="paper-aws">
            <img loading="lazy" src={`/assets/aws/${icon}.svg`} alt="" />
            <strong>{service}</strong>
          </div>
          <p>{application}</p>
          <SourceExcerpt snippet={snippet} />
          {more && (
            <>
              <p>{followUp}</p>
              <SourceExcerpt snippet={more} />
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export function ResearchShelf() {
  return (
    <div className="research-library">
      {Object.keys(papers).map((id) => (
        <Paper key={id} id={id} />
      ))}
    </div>
  );
}
