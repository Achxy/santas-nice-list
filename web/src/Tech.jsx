import { DrawWorkflow } from "./DrawWorkflow.jsx";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Banner, BannerContent, Card, FlexLayout, H2, Link, StackLayout, Table, TBody, TD, TH, THead, TR, Tag, Text } from "@salt-ds/core";
import { Code, CEDAR, LEAN, HatWidget, HallWidget, SpliceWidget } from "./Widgets.jsx";
import { Header, Footer } from "./Landing.jsx";
import { FingerprintDemo, PaperFigure, PaperStack, ResearchShelf, ServiceFlow, TestResults, sectionArt } from "./TechFigures.jsx";
import DrawJourney from "./DrawJourney.jsx";
import "./exchange-page.css";
import "./tech.css";

const results = { instances: 3000, checkerAgreement: 3000, drawsVerified: 2651, impossibilityCertificatesVerified: 349, splices: 1765, pocketRedraws: 612 };
const sources = {
  pipeline: ["backend/src/steps.mjs", "backend/template.yaml"],
  sampling: ["backend/src/engine.mjs"],
  impossible: ["proofs/SantaProofs/Draw.lean"],
  lean: ["proofs/SantaProofs/Draw.lean", "proofs/SantaProofs/Dropout.lean"],
  trust: ["proofs/Main.lean", "backend/src/lean.mjs"],
  testing: ["backend/test/diff.test.mjs"],
  dropout: ["backend/src/engine.mjs", "backend/src/api.mjs"],
  sealing: ["backend/src/common.mjs"],
  cedar: ["backend/policies/santa.cedar", "backend/policies/schema.cedarschema.json"],
  analysis: ["backend/policies/prove.sh", "backend/policies/proof-output.txt"],
  commit: ["backend/src/steps.mjs"],
  data: ["backend/src/api.mjs", "backend/template.yaml"],
  judge: ["backend/src/demo.mjs"],
};

const up = { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.4 } };

const SECTIONS = [
  ["overview", "Overview"], ["pipeline", "The draw pipeline"], ["sampling", "Sampling a fair draw"], ["impossible", "Impossible groups"],
  ["lean", "The Lean proofs"], ["trust", "Certificate checking"], ["testing", "Differential testing"], ["dropout", "Dropout repair"],
  ["sealing", "Sealing with KMS"], ["cedar", "Authorization with Cedar"], ["analysis", "Proving the policy"], ["commit", "Draw fingerprint"],
  ["data", "Data model and API"], ["judge", "Judge mode"], ["reading", "Research"],
];

const ROUTES = [
  ["POST", "/demo", "none", "Create 3–5 Cognito accounts for the selected judge group"],
  ["GET", "/me/groups", "JWT", "Groups you organise or belong to"],
  ["POST", "/groups", "JWT", "Create a group with members, budget, date and family rules"],
  ["GET", "/groups/{id}", "JWT + Cedar ViewGroup", "Group details; never the pairs"],
  ["PUT", "/groups/{id}/wishlist", "JWT + Cedar EditWishlist", "Save your wishlist"],
  ["POST", "/groups/{id}/draw", "JWT + Cedar RunDraw", "Start the Step Functions draw (synchronous Express execution)"],
  ["GET", "/groups/{id}/assignment", "JWT + Cedar ReadAssignment", "Decrypt and return your own card"],
  ["GET", "/groups/{id}/assignment/{giver}", "JWT + Cedar ReadAssignment", "Someone else's card: always 403, with the Cedar decision"],
  ["POST", "/groups/{id}/dropout", "JWT + Cedar MarkDropout", "Remove a member and repair the draw, re-checked by Lean"],
];

function Toc({ active }) {
  return (
    <nav className="toc" aria-label="On this page">
      <Text styleAs="label" color="secondary">On this page</Text>
      {SECTIONS.map(([id, t]) => <a key={id} href={`#/tech/${id}`} className={active === id ? "on" : ""} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); }}>{t}</a>)}
    </nav>
  );
}

function S({ id, title, children }) {
  return (
    <motion.section id={id} className="tsec" {...up}>
      <H2 className="tsec-title"><img loading="lazy" src={sectionArt[id]} alt="" />{title}</H2>
      <StackLayout gap={2}>{children}</StackLayout>
      {sources[id] && <div className="tech-sources">{sources[id].map((file) =>
        <a key={file} href={`https://github.com/Achxy/santas-nice-list/blob/main/${file}`} target="_blank" rel="noreferrer"><code>{file}</code> ↗</a>
      )}</div>}
    </motion.section>
  );
}

export default function Tech({ hash }) {
  useEffect(() => {
    const id = hash.split("/")[2];
    if (!SECTIONS.some(([key]) => key === id)) return;
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  const [active, setActive] = useState("overview");
  useEffect(() => {
    document.title = "Technical breakdown · Sorted";
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-30% 0px -60% 0px" });
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => { io.disconnect(); document.title = "Sorted · Secret Santa, proven"; };
  }, []);
  return (
    <div className="landing tech">
      <Header />
      <header className="tech-hero">
        <div className="wrap tech-intro">
          <div>
            <Tag variant="secondary" bordered>Technical breakdown</Tag>
            <h1 className="tech-title">How Sorted proves a Secret Santa<span>.</span></h1>
            <Text className="lede">Follow a draw from the first shuffle to a sealed card. Try the rules, inspect the Lean proofs and see what happens when the organiser tries to peek.</Text>
          </div>
          <PaperStack />
        </div>
      </header>
      <div className="wrap tech-grid">
        <Toc active={active} />
        <main className="tech-body">
          <S id="overview" title="Overview">
            <Text>Sorted splits the problem in two. <strong>Fairness</strong> is about the draw itself: nobody gets themselves, family rules hold, everyone gives and receives exactly one gift, and late dropouts are repaired without a full re-draw. <strong>Privacy</strong> is about who can see the result: only the giver may read their own card, and that includes the organiser.</Text>
            <Text>Fairness is enforced by a checker written and proven in Lean&nbsp;4. Privacy is enforced by AWS KMS encryption bound to each giver and by Cedar policies evaluated in Amazon Verified Permissions, and we prove those policies say what we claim with Cedar Analysis.</Text>
            <ServiceFlow flow="app" label="How a signed-in organiser starts a draw" />
          </S>

          <S id="pipeline" title="The draw pipeline">
            <Text>Pressing <em>Run the draw</em> starts an AWS Step Functions Express workflow (<code>santa-sorted-draw</code>), executed synchronously so the organiser gets the result in one request.</Text>
            <Card variant="secondary"><DrawWorkflow detailed /></Card>
          </S>

          <S id="sampling" title="Sampling a fair draw">
            <Text>A valid draw is a permutation with no fixed points (a derangement) that avoids every forbidden pair. For unconstrained groups the share of permutations that are derangements tends to 1/e, so rejection sampling needs about e ≈ 2.72 tries on average and returns each valid draw with equal probability.</Text>
            <Text>With many family rules the valid set can get tiny. After 20,000 rejected tries the engine switches to a randomised maximum matching (Kuhn's augmenting paths on a shuffled order). That is still valid, and still checked by Lean, but it's no longer exactly uniform. Lean checks the resulting assignments for validity. It does not certify the sampling distribution.</Text>
            <HatWidget />
          </S>

          <S id="impossible" title="Impossible groups">
            <Text>Sometimes no valid draw exists. Hall's marriage theorem gives the exact condition: every set of k givers must be allowed to give to at least k distinct people. When the maximum matching is short of perfect, König's construction finds a set of givers whose allowed recipients are too few, and that set is the certificate.</Text>
            <Banner status="error"><BannerContent><Text>Example certificate: Meera and Kabir can only give to Diya. That's 2 givers and 1 recipient, so no draw exists.</Text></BannerContent></Banner>
            <Text>Lean checks the certificate before the app shows it, using <code>Santa.checkHall_sound</code>: if the givers are distinct and their combined allowed recipients number fewer than the givers, then no valid draw exists. The proof is a pigeonhole argument.</Text>
            <HallWidget />
            <PaperFigure paper="santa" image="cycles" page={4} number={1} alt="A four-person graph with one possible draw and alternative cycles">
              Liberti and Raimondi ask what a giver can deduce from a single pairing. Sorted checks whether a draw satisfies the rules. A tight set of rules can still make other pairings predictable.
            </PaperFigure>
          </S>

          <S id="lean" title="The Lean proofs">
            <Code code={LEAN} lang="lean4" title="proofs/SantaProofs/Draw.lean and Dropout.lean" />
            <div className="tech-table"><Table>
              <THead><TR><TH>Theorem</TH><TH>Statement in words</TH></TR></THead>
              <TBody>
                <TR><TD><code className="thm">Santa.check_iff</code></TD><TD>The executable checker returns true exactly for valid draws. Soundness and completeness together.</TD></TR>
                <TR><TD><code className="thm">Santa.checkHall_sound</code></TD><TD>An accepted Hall certificate rules out every valid draw.</TD></TR>
                <TR><TD><code className="thm">Santa.Dropout.splice_valid</code></TD><TD>Removing x and letting x's giver inherit x's recipient keeps the draw valid, provided they weren't drawing each other and the new pair is allowed.</TD></TR>
                <TR><TD><code className="thm">Santa.Dropout.splice_twoCycle_fails</code></TD><TD>If they were drawing each other, the splice makes the giver draw themselves.</TD></TR>
                <TR><TD><code className="thm">Santa.Dropout.splice_minimal</code></TD><TD>The splice changes exactly one person's card.</TD></TR>
              </TBody>
            </Table></div>
            <Text>The project uses Lean 4.37.1 with no Mathlib, so <code>lake build</code> finishes in seconds and CI (<code>.github/workflows/proofs.yml</code>) re-checks every proof on each push.</Text>
          </S>

          <S id="trust" title="Certificate checking">
            <Text>The search code is fast, ordinary JavaScript, and it doesn't need to be trusted. Its answers do. Every draw, impossibility certificate and repaired draw goes to <code>santa-check</code>, a native binary compiled from <code>proofs/Main.lean</code> and built against glibc 2.17 so it runs inside AWS Lambda. A rejected draw stops before the app stores any assignments.</Text>
            <Text>The trusted base on this path is the Lean kernel, the compiler, and a 40-line input parser in <code>Main.lean</code>. The output names the theorem that applies, for example <code>{`{"valid":true,"theorem":"Santa.check_iff"}`}</code>, and the app shows it.</Text>
            <ServiceFlow flow="check" label="How a valid draw reaches storage" />
          </S>

          <S id="testing" title="Differential testing">
            <Text>Following the way AWS tests Cedar's Rust code against its Lean model, we generate random groups and compare the JavaScript engine with the Lean binary on every one.</Text>
            <TestResults results={results} />
            <Code lang="json" title="node backend/test/diff.test.mjs 3000" code={JSON.stringify(results, null, 2)} />
            <PaperFigure paper="vgd" image="testing" page={4} number={2} alt="Random Cedar requests go to a Lean model and production code, then their decisions are compared">
              Cedar compares Rust with its Lean model. Sorted sends the same candidate draw to JavaScript and Lean, then checks that both return the same verdict.
            </PaperFigure>
          </S>

          <S id="dropout" title="Dropout repair">
            <Text>When x drops out after the draw, let g be the person who drew x. The splice gives g the person x was buying for. One card changes, nobody else learns anything, and <code>splice_valid</code> proves the result is valid.</Text>
            <Text>The splice fails in exactly two cases: g and x were drawing each other (so g would get themselves), or the new pair breaks a family rule. Then the engine re-draws a pocket of players, expanding the search if necessary, and Lean checks the whole result again.</Text>
            <SpliceWidget />
          </S>

          <S id="sealing" title="Sealing with KMS">
            <Text>Each card is encrypted with a customer-managed AWS KMS key, using the group ID and the giver's email as the <strong>encryption context</strong>. KMS won't decrypt a card unless the request names the same giver, so even a bug that fetched the wrong row couldn't open it under someone else's identity.</Text>
            <Text>The draw is also sealed while it moves between Step Functions states, so it never appears in plain text in the execution history.</Text>
            <ServiceFlow flow="read" label="Opening a card after authorisation" />
          </S>

          <S id="cedar" title="Authorization with Cedar">
            <Text>Every read and organiser action calls Amazon Verified Permissions <code>IsAuthorized</code> with the caller, the action and the resource. The policy store runs in strict validation mode against a Cedar schema (<code>backend/policies/schema.cedarschema.json</code>).</Text>
            <Code code={CEDAR} lang="cedar" title="backend/policies/santa.cedar" />
            <Text>The API returns the real decision, including the policy that decided it. That's why peeking gives a 403 that names <code>nobody-else-reads-assignments</code>.</Text>
          </S>

          <S id="analysis" title="Proving the policy">
            <Text>Cedar Analysis compiles policies to SMT with a symbolic compiler written in Lean and proven sound and complete. We use <code>cedar-lean-cli</code> to compare our production policies with a one-line specification, "only the giver may read".</Text>
            <Code lang="json" title="backend/policies/proof-output.txt" code={`| User | ReadAssignment | Assignment | pset1 is equivalent to pset2 |`} />
            <Text>A tempting extra policy that lets organisers read the draw (<code>buggy-organiser-peeks.cedar</code>) is reported as strictly more permissive, with a counterexample. Run it yourself with <code>backend/policies/prove.sh</code>.</Text>
            <PaperFigure paper="cedar" image="entities" page={5} number={3} alt="Cedar’s TinyTodo example connects users, teams and a list">
              The paper’s example connects users to teams and lists. Sorted connects a user to a group and an assignment. The assignment’s giver determines who can open it.
            </PaperFigure>
          </S>

          <S id="commit" title="Draw fingerprint">
            <Text>At sealing time Sorted publishes SHA-256(pairs ‖ salt). The app seals the salt with KMS. A new draw gets a fresh salt, so anyone who saved the earlier fingerprint can spot the change.</Text>
            <FingerprintDemo />
          </S>

          <S id="data" title="Data model and API">
            <Text>One DynamoDB table with a partition key and a sort key:</Text>
            <div className="tech-table"><Table>
              <THead><TR><TH>pk</TH><TH>sk</TH><TH>Holds</TH></TR></THead>
              <TBody>
                <TR><TD><code>GROUP#id</code></TD><TD><code>META</code></TD><TD>Name, budget, date, rules, status, fingerprint</TD></TR>
                <TR><TD><code>GROUP#id</code></TD><TD><code>MEMBER#000</code></TD><TD>Name, email, wishlist, active flag</TD></TR>
                <TR><TD><code>GROUP#id</code></TD><TD><code>ASSIGN#idx</code></TD><TD>KMS ciphertext of one giver's card, draw version</TD></TR>
                <TR><TD><code>USER#email</code></TD><TD><code>GROUP#id</code></TD><TD>Index of groups per person, with their role</TD></TR>
              </TBody>
            </Table></div>
            <div className="tech-table"><Table>
              <THead><TR><TH>Method</TH><TH>Route</TH><TH>Auth</TH><TH>Does</TH></TR></THead>
              <TBody>{ROUTES.map(([m, r, a, d]) => <TR key={m + r}><TD><code>{m}</code></TD><TD><code>{r}</code></TD><TD>{a}</TD><TD>{d}</TD></TR>)}</TBody>
            </Table></div>
          </S>

          <S id="judge" title="Judge mode">
            <Text>In <a href="#/app/judge">judge mode</a>, choose three to five players, edit their wishes and set the rules. On confirmation, <code>POST /demo</code> creates a Cognito account for each seat and returns separate sessions. Switch seats to test which cards each player can open. Explore each step below. Your own draw adds measured request counts and timings.</Text>
            <div className="exchange tech-journey"><DrawJourney /></div>
          </S>

          <S id="reading" title="Built on top of decades of research">
            <ResearchShelf />
            <FlexLayout gap={2} wrap><Link href="https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development">Lean into verified software development (AWS, 2024)</Link><Link href="https://aws.amazon.com/blogs/opensource/introducing-cedar-analysis-open-source-tools-for-verifying-authorization-policies">Introducing Cedar Analysis (AWS, 2025)</Link></FlexLayout>
          </S>
        </main>
      </div>
      <Footer />
    </div>
  );
}
