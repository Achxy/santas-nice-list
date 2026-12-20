import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Banner, BannerContent, Card, FlexLayout, H2, H3, Link, StackLayout, Step, Stepper, Table, TBody, TD, TH, THead, TR, Tag, Text } from "@salt-ds/core";
import { Code, CEDAR, LEAN } from "./Widgets.jsx";
import { Header, Footer } from "./Landing.jsx";

const up = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.5 } };

const SECTIONS = [
  ["overview", "Overview"], ["pipeline", "The draw pipeline"], ["sampling", "Sampling a fair draw"], ["impossible", "Impossible groups"],
  ["lean", "The Lean proofs"], ["trust", "Certificate checking"], ["testing", "Differential testing"], ["dropout", "Dropout repair"],
  ["sealing", "Sealing with KMS"], ["cedar", "Authorization with Cedar"], ["analysis", "Proving the policy"], ["commit", "Draw fingerprint"],
  ["data", "Data model and API"], ["judge", "Judge mode"], ["limits", "Honest limits"],
];

const ROUTES = [
  ["POST", "/demo", "none", "Create five Cognito users and a ready group (judge mode)"],
  ["GET", "/me/groups", "JWT", "Groups you organise or belong to"],
  ["POST", "/groups", "JWT", "Create a group with members, budget, date and family rules"],
  ["GET", "/groups/{id}", "JWT + Cedar ViewGroup", "Group details; never the pairs"],
  ["PUT", "/groups/{id}/wishlist", "JWT, member", "Save your wishlist"],
  ["POST", "/groups/{id}/draw", "JWT + Cedar RunDraw", "Start the Step Functions draw (synchronous Express execution)"],
  ["GET", "/groups/{id}/assignment", "JWT + Cedar ReadAssignment", "Decrypt and return your own card"],
  ["GET", "/groups/{id}/assignment/{giver}", "JWT + Cedar ReadAssignment", "Someone else's card: always 403, with the Cedar decision"],
  ["POST", "/groups/{id}/dropout", "JWT + Cedar RunDraw", "Remove a member and repair the draw, re-checked by Lean"],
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
      <H2 className="tsec-title">{title}</H2>
      <StackLayout gap={2}>{children}</StackLayout>
    </motion.section>
  );
}

export default function Tech() {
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
        <div className="wrap">
          <Tag variant="secondary" bordered>Technical breakdown</Tag>
          <h1 className="tech-title">How Sorted proves a Secret Santa.</h1>
          <Text className="lede">The whole system in one page: how a draw is sampled, how Lean checks it, how AWS keeps it sealed, and what we can and can't promise. Every claim links to the file that implements it.</Text>
        </div>
      </header>
      <div className="wrap tech-grid">
        <Toc active={active} />
        <main className="tech-body">
          <S id="overview" title="Overview">
            <Text>Sorted splits the problem in two. <strong>Fairness</strong> is about the draw itself: nobody gets themselves, family rules hold, everyone gives and receives exactly one gift, and late dropouts are repaired without a full re-draw. <strong>Privacy</strong> is about who can see the result: only the giver may read their own card, and that includes the organiser.</Text>
            <Text>Fairness is enforced by a checker written and proven in Lean&nbsp;4. Privacy is enforced by AWS KMS encryption bound to each giver and by Cedar policies evaluated in Amazon Verified Permissions, and we prove those policies say what we claim with Cedar Analysis.</Text>
          </S>

          <S id="pipeline" title="The draw pipeline">
            <Text>Pressing <em>Run the draw</em> starts an AWS Step Functions Express workflow (<code>santa-sorted-draw</code>), executed synchronously so the organiser gets the result in one request.</Text>
            <Card variant="secondary"><Stepper orientation="vertical">
              <Step label="CheckFeasible" description="Build the allowed-pairs matrix and run Hall's test. If it fails, emit a certificate and stop." stage="completed" />
              <Step label="Sample" description="Rejection-sample a derangement that respects every rule, using crypto.getRandomValues. The result is KMS-encrypted before it leaves the step." stage="completed" />
              <Step label="LeanVerify" description="Decrypt inside Lambda and pipe the draw to santa-check, the native binary compiled from proofs/Main.lean. Anything but valid=true aborts." stage="completed" />
              <Step label="Seal" description="Encrypt each giver's card separately, store it in DynamoDB, publish the SHA-256 fingerprint." stage="completed" />
            </Stepper></Card>
            <Text color="secondary">Source: <code>backend/src/steps.mjs</code>, <code>backend/template.yaml</code>.</Text>
          </S>

          <S id="sampling" title="Sampling a fair draw">
            <Text>A valid draw is a permutation with no fixed points (a derangement) that avoids every forbidden pair. For unconstrained groups the share of permutations that are derangements tends to 1/e, so rejection sampling needs about e ≈ 2.72 tries on average and returns each valid draw with equal probability.</Text>
            <Text>With many family rules the valid set can get tiny. After 20,000 rejected tries the engine switches to a randomised maximum matching (Kuhn's augmenting paths on a shuffled order). That is still valid, and still checked by Lean, but it's no longer exactly uniform. Exact uniform sampling of constrained draws means counting perfect matchings, which is #P-complete (Valiant, 1979).</Text>
            <Text color="secondary">Source: <code>backend/src/engine.mjs</code> (<code>draw</code>, <code>maxMatching</code>).</Text>
          </S>

          <S id="impossible" title="Impossible groups">
            <Text>Sometimes no valid draw exists. Hall's marriage theorem gives the exact condition: every set of k givers must be allowed to give to at least k distinct people. When the maximum matching is short of perfect, König's construction finds a set of givers whose allowed recipients are too few, and that set is the certificate.</Text>
            <Banner status="error"><BannerContent><Text>Example certificate: Meera and Kabir can only give to Diya. That's 2 givers and 1 recipient, so no draw exists.</Text></BannerContent></Banner>
            <Text>Lean checks the certificate before the app shows it, using <code>Santa.checkHall_sound</code>: if the givers are distinct and their combined allowed recipients number fewer than the givers, then no valid draw exists. The proof is a pigeonhole argument.</Text>
          </S>

          <S id="lean" title="The Lean proofs">
            <Code code={LEAN} lang="lean4" title="proofs/SantaProofs/Draw.lean and Dropout.lean" />
            <Table>
              <THead><TR><TH>Theorem</TH><TH>Statement in words</TH></TR></THead>
              <TBody>
                <TR><TD><code className="thm">Santa.check_iff</code></TD><TD>The executable checker returns true exactly for valid draws. Soundness and completeness together.</TD></TR>
                <TR><TD><code className="thm">Santa.checkHall_sound</code></TD><TD>An accepted Hall certificate rules out every valid draw.</TD></TR>
                <TR><TD><code className="thm">Santa.Dropout.splice_valid</code></TD><TD>Removing x and letting x's giver inherit x's recipient keeps the draw valid, provided they weren't drawing each other and the new pair is allowed.</TD></TR>
                <TR><TD><code className="thm">Santa.Dropout.splice_twoCycle_fails</code></TD><TD>If they were drawing each other, the splice makes the giver draw themselves.</TD></TR>
                <TR><TD><code className="thm">Santa.Dropout.splice_minimal</code></TD><TD>The splice changes exactly one person's card.</TD></TR>
              </TBody>
            </Table>
            <Text>The project uses Lean 4.37.1 with no Mathlib, so <code>lake build</code> finishes in seconds and CI (<code>.github/workflows/proofs.yml</code>) re-checks every proof on each push.</Text>
          </S>

          <S id="trust" title="Certificate checking">
            <Text>The search code is fast, ordinary JavaScript, and it doesn't need to be trusted. Its answers do. Every draw, impossibility certificate and repaired draw is handed to <code>santa-check</code>, a native binary compiled from <code>proofs/Main.lean</code> and built against glibc 2.17 so it runs inside AWS Lambda. Nothing is stored unless the verified checker accepts it.</Text>
            <Text>The trusted base on this path is the Lean kernel, the compiler, and a 40-line input parser in <code>Main.lean</code>. The output names the theorem that applies, for example <code>{`{"valid":true,"theorem":"Santa.check_iff"}`}</code>, and the app shows it.</Text>
          </S>

          <S id="testing" title="Differential testing">
            <Text>Following the way AWS tests Cedar's Rust code against its Lean model, we generate random groups and compare the JavaScript engine with the Lean binary on every one.</Text>
            <Code lang="json" title="node backend/test/diff.test.mjs 3000" code={`{ "instances": 3000, "checkerAgreement": 3000, "drawsVerified": 2651,
  "impossibilityCertificatesVerified": 349, "splices": 1765, "pocketRedraws": 612 }`} />
          </S>

          <S id="dropout" title="Dropout repair">
            <Text>When x drops out after the draw, let g be the person who drew x. The splice gives g the person x was buying for. One card changes, nobody else learns anything, and <code>splice_valid</code> proves the result is valid.</Text>
            <Text>The splice fails in exactly two cases: g and x were drawing each other (so g would get themselves), or the new pair breaks a family rule. Then the engine re-draws a small "pocket" of two or three people, keeping everyone else's card, and Lean checks the whole result again.</Text>
            <Text color="secondary">Source: <code>backend/src/engine.mjs</code> (<code>dropout</code>), <code>POST /groups/{"{id}"}/dropout</code> in <code>backend/src/api.mjs</code>.</Text>
          </S>

          <S id="sealing" title="Sealing with KMS">
            <Text>Each card is encrypted with a customer-managed AWS KMS key, using the giver's email as the <strong>encryption context</strong>. KMS won't decrypt a card unless the request names the same giver, so even a bug that fetched the wrong row couldn't open it under someone else's identity.</Text>
            <Text>The draw is also sealed while it moves between Step Functions states, so it never appears in plain text in the execution history.</Text>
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
          </S>

          <S id="commit" title="Draw fingerprint">
            <Text>At sealing time Sorted publishes SHA-256(pairs ‖ salt). The salt is KMS-sealed, so the fingerprint reveals nothing, but any re-roll changes it. An organiser can't quietly re-draw for a better pairing.</Text>
          </S>

          <S id="data" title="Data model and API">
            <Text>One DynamoDB table with a partition key and a sort key:</Text>
            <Table>
              <THead><TR><TH>pk</TH><TH>sk</TH><TH>Holds</TH></TR></THead>
              <TBody>
                <TR><TD><code>GROUP#id</code></TD><TD><code>META</code></TD><TD>Name, budget, date, rules, status, fingerprint</TD></TR>
                <TR><TD><code>GROUP#id</code></TD><TD><code>MEMBER#000</code></TD><TD>Name, email, wishlist, active flag</TD></TR>
                <TR><TD><code>GROUP#id</code></TD><TD><code>ASSIGN#idx</code></TD><TD>KMS ciphertext of one giver's card, draw version</TD></TR>
                <TR><TD><code>USER#email</code></TD><TD><code>GROUP#id</code></TD><TD>Index of groups per person, with their role</TD></TR>
              </TBody>
            </Table>
            <Table>
              <THead><TR><TH>Method</TH><TH>Route</TH><TH>Auth</TH><TH>Does</TH></TR></THead>
              <TBody>{ROUTES.map(([m, r, a, d]) => <TR key={m + r}><TD><code>{m}</code></TD><TD><code>{r}</code></TD><TD>{a}</TD><TD>{d}</TD></TR>)}</TBody>
            </Table>
          </S>

          <S id="judge" title="Judge mode">
            <Text><code>POST /demo</code> is the only unauthenticated route. It creates five real users in the Cognito user pool (AdminCreateUser, AdminSetUserPassword, AdminInitiateAuth), creates a group with a family rule and wishlists, and returns a session for each person. The browser keeps all five, so a judge can switch seats and confirm that each person only ever sees their own card. Demo emails use the reserved <code>.invalid</code> domain, so nothing is ever sent.</Text>
          </S>

          <S id="limits" title="Honest limits">
            <Text><strong>Trust model.</strong> Whoever controls the AWS account can change policies or use the KMS key. The guarantee is that the organiser role inside the app can't read the draw, and that the policy is proven to say so. A fully trustless Secret Santa needs cryptographic protocols, such as the work of Mauw, Radomirović and Ryan, or ZK Secret Santa (2025).</Text>
            <Text><strong>The splice leaks a little.</strong> The person who inherits learns who the dropout was buying for. Pocket re-draws avoid that at the cost of changing more cards.</Text>
            <Text><strong>Uniformity isn't proven in Lean.</strong> Rejection sampling is uniform by construction, and the matching fallback isn't uniform.</Text>
            <Text><strong>Sign-up auto-confirms emails</strong> through a Cognito pre-sign-up trigger, so the demo works without SES production access.</Text>
            <FlexLayout gap={2} wrap><Link href="https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development">Lean into verified software development (AWS, 2024)</Link><Link href="https://aws.amazon.com/blogs/opensource/introducing-cedar-analysis-open-source-tools-for-verifying-authorization-policies">Introducing Cedar Analysis (AWS, 2025)</Link></FlexLayout>
          </S>
        </main>
      </div>
      <Footer />
    </div>
  );
}
