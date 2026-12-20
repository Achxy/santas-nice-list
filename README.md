<p align="center">
  <img src="docs/img/logo.svg" width="104" alt="Sorted logo: a red gift box with a gold bow">
</p>

<h1 align="center">Sorted: Secret Santa, proven.</h1>

<p align="center">
  A Secret Santa for friends who have moved to different cities.<br>
  A <b>Lean 4 proof</b> checks every draw, and nobody, <b>not even the organiser</b>, can see who drew whom.
</p>

<p align="center">
  <a href="https://main.d2iy5bthrwuq4c.amplifyapp.com"><b>Live site</b></a> ·
  <a href="https://main.d2iy5bthrwuq4c.amplifyapp.com/#/app"><b>Test as a judge</b></a> ·
  <a href="https://main.d2iy5bthrwuq4c.amplifyapp.com/#/tech"><b>Technical breakdown</b></a> ·
  <a href="docs/VIDEO.md">Video script</a>
</p>

<p align="center">
  <img alt="Lean 4.37.1" src="https://img.shields.io/badge/Lean-4.37.1-1f4d3a?style=flat-square">
  <img alt="Cedar" src="https://img.shields.io/badge/Cedar-Verified%20Permissions-b3261e?style=flat-square">
  <img alt="AWS SAM" src="https://img.shields.io/badge/AWS-SAM%20%C2%B7%20ap--south--1-ff9900?style=flat-square&logo=amazonwebservices&logoColor=white">
  <img alt="Node 22" src="https://img.shields.io/badge/Node-22-339933?style=flat-square&logo=nodedotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white">
  <img alt="Salt DS" src="https://img.shields.io/badge/UI-Salt%20design%20system-2a2f3a?style=flat-square">
  <img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-e2b54a?style=flat-square">
</p>

<p align="center">
  Built for <a href="https://www.wemakedevs.org/aws/winter">AWS Winter Hacks 2026</a> (WeMakeDevs × AWS Builder Center), idea brief <i>"Secret Santa, Sorted"</i>.
</p>

<p align="center">
  <a href="https://main.d2iy5bthrwuq4c.amplifyapp.com"><img src="docs/img/landing.jpg" width="900" alt="The Sorted home page: a cranberry hero reading 'Secret Santa, proven.' above a row of handwritten name chits stamped Sealed"></a>
</p>

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/emoji/detective_3d.png" width="30" align="top" alt=""> Judges, start here

You don't need to sign up. Press **Test as a Judge** in the navigation bar, or **Enter as a judge** on the home page. The backend (`POST /demo`) creates five real Cognito accounts and a ready-made group called *Class of '22 Secret Santa*. It includes a family rule: Meera and Kabir can't draw each other.

<table>
  <tr>
    <td width="33%" valign="top">
      <img src="web/public/assets/emoji/sparkles_3d.png" width="40" alt=""><br>
      <b>1. Run the draw</b><br>
      You start as the organiser. Watch the four Step Functions states run, and see Lean's verdict.
    </td>
    <td width="33%" valign="top">
      <img src="web/public/assets/emoji/love_letter_3d.png" width="40" alt=""><br>
      <b>2. Switch seats</b><br>
      Tap any name chit on the red band. You're now signed in as that person, with their own Cognito token.
    </td>
    <td width="33%" valign="top">
      <img src="web/public/assets/emoji/locked_with_key_3d.png" width="40" alt=""><br>
      <b>3. Try to peek</b><br>
      Open your own card, then ask for someone else's. Amazon Verified Permissions answers <code>403</code> and names the Cedar policy that denied it.
    </td>
  </tr>
  <tr>
    <td><img src="docs/img/app-draw.jpg" alt="The organiser's group page after the draw, showing the seat chits and the Lean-verified draw steps"></td>
    <td><img src="docs/img/app-card.jpg" alt="Meera's seat with her card open, showing who she is buying for and the Cedar ALLOW decision"></td>
    <td><img src="docs/img/app-peek.jpg" alt="Kabir asking for Meera's card and getting HTTP 403, Denied by Cedar policy nobody-else-reads-assignments"></td>
  </tr>
</table>

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/emoji/scroll_3d.png" width="30" align="top" alt=""> The problem

In Indian colleges the game is chits in a bowl, a week of secret gifts and a reveal at the Christmas party ([Deccan Herald, 2012](https://www.deccanherald.com/india/karnataka/bengaluru/a-little-mystery-lot-fun-2379906)). Five years later the same class is spread across Bengaluru, Delhi, Pune and Kochi. There's no bowl, so somebody "just does the draw", and that person knows everything.

Big platforms find this hard too. RedditGifts once matched more than 250,000 people and was shut down in 2021. Imgur dropped its Secret Santa in 2024, citing privacy concerns ([NPR, 2024](https://www.npr.org/2024/12/23/nx-s1-5235596/reddit-secret-santa-gift-exchange-christmas)).

The hackathon brief names the hard part: *a valid draw when some pairs are off-limits, then handling a late dropout without revealing the assignments.* We treat each of those as a theorem.

| | What goes wrong | How often | What Sorted does | Guarantee |
|:-:|---|---|---|---|
| <img src="web/public/assets/emoji/wrapped_gift_3d.png" width="28" alt=""> | Someone draws their own name | 63% of honest hat draws (1 − 1/e) | Uniform rejection sampling with a CSPRNG, about 2.7 tries | Lean checker `Santa.check_iff` |
| <img src="web/public/assets/emoji/balance_scale_3d.png" width="28" alt=""> | Family rules make it impossible | Can happen with only 3 people | Names the stuck group ("Asha and Bilal can only give to Chitra") | Lean `Santa.checkHall_sound` (Hall's theorem, easy half) |
| <img src="web/public/assets/emoji/airplane_3d.png" width="28" alt=""> | Someone drops out after the draw | Every year | Whoever drew them inherits their giftee; one card changes | Lean `Santa.Dropout.splice_valid` |
| <img src="web/public/assets/emoji/detective_3d.png" width="28" alt=""> | The organiser peeks | Always possible with paper or a spreadsheet | KMS-sealed per giver; Cedar authorises every read | Cedar Analysis: policy ≡ "only the giver reads" |

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/emoji/puzzle_piece_3d.png" width="30" align="top" alt=""> Proven fair: Lean 4

`proofs/` is a plain Lean 4 project with no Mathlib, so `lake build` finishes in seconds.

```lean
structure Valid (forb : Fin n → Fin n → Bool) (f : Fin n → Fin n) : Prop where
  noSelf : ∀ i, f i ≠ i                 -- nobody draws themselves
  noForb : ∀ i, forb i (f i) = false    -- respects family rules
  inj    : ∀ i j, f i = f j → i = j     -- one gift each

theorem check_iff : check forb f = true ↔ Valid forb f                       -- sound and complete
theorem checkHall_sound (h : checkHall forb A = true) : ¬ ∃ f, Valid forb f   -- impossibility certificates
theorem splice_valid … (hno2 : f x ≠ g) (hallow : forb g (f x) = false) :
    ValidOn (S.erase x) forb (splice f x g)                                   -- dropouts
theorem splice_twoCycle_fails (h : f x = g) : splice f x g g = g              -- why the 2-cycle case needs a re-draw
theorem splice_minimal (hy : y ≠ g) : splice f x g y = f y                    -- only one card changes
```

**Design: certificate checking.** The search code doesn't need to be trusted. It covers the shuffle, the matching, the Hall violator found with König's theorem, and the pocket re-draws, and it's ordinary JavaScript in [`backend/src/engine.mjs`](backend/src/engine.mjs). Every result goes through `santa-check`, a native binary compiled from [`proofs/Main.lean`](proofs/Main.lean), and is stored only if Lean accepts it. The only unverified code on that path is a 40-line token parser.

```mermaid
flowchart LR
  E["engine.mjs<br/>(untrusted search)"] -->|proposed draw| C{{"santa-check<br/>Lean 4 binary in Lambda"}}
  E -->|"impossible + Hall certificate"| C
  C -->|"accepted (check_iff / checkHall_sound)"| S[(Sealed and stored)]
  C -->|rejected| X[Discarded, never stored]
  classDef lean fill:#1f4d3a,stroke:#e2b54a,color:#fff;
  classDef bad fill:#8e1c16,stroke:#8e1c16,color:#fff;
  class C lean; class X bad;
```

**Differential testing** follows how AWS tests Cedar's Rust code against its Lean model ([AWS, 2024](https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development)):

```console
$ node backend/test/diff.test.mjs 3000
{"instances":3000,"checkerAgreement":3000,"drawsVerified":2651,
 "impossibilityCertificatesVerified":349,"splices":1765,"pocketRedraws":612}
```

### When someone drops out

If Kabir drops out, whoever was buying for Kabir now buys for Kabir's giftee. Exactly one card changes (`splice_minimal`). If the two were drawing each other, the splice would hand someone their own name (`splice_twoCycle_fails`), so the engine re-draws a small pocket instead and Lean checks the whole result again.

```mermaid
flowchart LR
  subgraph Before
    direction LR
    A1[Asha] --> K1[Kabir] --> D1[Diya]
  end
  subgraph After["After Kabir drops out"]
    direction LR
    A2[Asha] --> D2[Diya]
  end
  Before -. "splice_valid · one card re-sealed" .-> After
```

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/emoji/shield_3d.png" width="30" align="top" alt=""> Proven private: Cedar and AWS

- **AWS KMS** encrypts each assignment, with the giver's email as the **encryption context**. The draw stays sealed even while it moves between Step Functions states.
- **Amazon Verified Permissions** decides every read, using the Cedar policies in [`backend/policies/santa.cedar`](backend/policies/santa.cedar):

```cedar
permit (principal, action == Santa::Action::"ReadAssignment", resource)
when   { resource.giver == principal };
forbid (principal, action == Santa::Action::"ReadAssignment", resource)
unless { resource.giver == principal };   // organiser included
```

- **Cedar Analysis** (`cedar-lean-cli`) proves the policy set says exactly "only the giver may read". Its symbolic compiler is written in Lean and proven sound and complete ([AWS, 2025](https://aws.amazon.com/blogs/opensource/introducing-cedar-analysis-open-source-tools-for-verifying-authorization-policies)). The full output is in [`backend/policies/proof-output.txt`](backend/policies/proof-output.txt):

  ```
  | User | ReadAssignment | Assignment | pset1 is equivalent to pset2 |
  ```

  It also catches a tempting "organiser can see the draw" policy and gives a counterexample ([`buggy-organiser-peeks.cedar`](backend/policies/buggy-organiser-peeks.cedar)).
- At draw time the app publishes a **SHA-256 commitment** of (pairs ‖ salt). KMS seals the salt, so the organiser can't quietly re-roll for a better pairing.

This is how opening a card works:

```mermaid
sequenceDiagram
  autonumber
  actor M as Meera
  participant G as API Gateway<br/>(Cognito JWT)
  participant L as Lambda
  participant P as Verified Permissions
  participant K as KMS
  participant D as DynamoDB
  M->>G: GET /groups/{id}/assignment
  G->>L: verified email = Meera
  L->>D: read the sealed card for Meera
  L->>P: isAuthorized(Meera, ReadAssignment, card)
  P-->>L: ALLOW (giver == principal)
  L->>K: Decrypt(box, context = {groupId, giver: Meera})
  K-->>L: recipient
  L-->>M: "You're buying for Rohan"
  Note over M,P: Kabir asking for Meera's card gets DENY → HTTP 403,<br/>naming the policy nobody-else-reads-assignments
```

**Lean all the way down:** AWS proves Cedar in Lean, we prove our draw in Lean, and Cedar's analyser, also proven in Lean, proves our access policy.

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/emoji/cloud_3d.png" width="30" align="top" alt=""> Built on AWS

Everything is serverless and deployed from one SAM template, [`backend/template.yaml`](backend/template.yaml), in `ap-south-1` (Mumbai).

<table>
  <tr>
    <td align="center" width="20%"><img src="web/public/assets/aws/AWSAmplify.svg" width="44" alt=""><br><b>Amplify Hosting</b><br><sub>Serves the React site</sub></td>
    <td align="center" width="20%"><img src="web/public/assets/aws/AmazonCognito.svg" width="44" alt=""><br><b>Cognito</b><br><sub>Sign-in and the one-click judge accounts</sub></td>
    <td align="center" width="20%"><img src="web/public/assets/aws/AmazonAPIGateway.svg" width="44" alt=""><br><b>API Gateway</b><br><sub>HTTP API with a Cognito JWT authoriser</sub></td>
    <td align="center" width="20%"><img src="web/public/assets/aws/AWSLambda.svg" width="44" alt=""><br><b>Lambda</b><br><sub>Node 22 handlers and the Lean binary</sub></td>
    <td align="center" width="20%"><img src="web/public/assets/aws/AWSStepFunctions.svg" width="44" alt=""><br><b>Step Functions</b><br><sub>Express workflow for each draw</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="web/public/assets/aws/AmazonVerifiedPermissions.svg" width="44" alt=""><br><b>Verified Permissions</b><br><sub>Cedar decides every read</sub></td>
    <td align="center"><img src="web/public/assets/aws/AWSKeyManagementService.svg" width="44" alt=""><br><b>KMS</b><br><sub>Per-giver sealing and the commitment salt</sub></td>
    <td align="center"><img src="web/public/assets/aws/AmazonDynamoDB.svg" width="44" alt=""><br><b>DynamoDB</b><br><sub>Groups, members, wishlists, sealed cards</sub></td>
    <td align="center"><img src="web/public/assets/aws/AWSCloudFormation.svg" width="44" alt=""><br><b>CloudFormation / SAM</b><br><sub>The whole stack in one template</sub></td>
    <td align="center"><img src="web/public/assets/aws/AmazonSimpleStorageService.svg" width="44" alt=""><br><b>S3</b><br><sub>Deployment artifacts</sub></td>
  </tr>
</table>

```mermaid
flowchart LR
  U([Browser]) --> AMP[Amplify Hosting]
  U -->|sign in| COG[Cognito]
  U -->|JWT| API[API Gateway]
  API --> FN[Lambda: api.mjs]
  FN -->|isAuthorized| AVP[Verified Permissions<br/>Cedar]
  FN -->|StartSyncExecution| SFN[[Step Functions Express]]
  SFN --> STEP[Lambda: steps.mjs<br/>+ Lean santa-check]
  FN --> KMS[KMS]
  STEP --> KMS
  FN --> DDB[(DynamoDB)]
  STEP --> DDB
  classDef aws fill:#232f3e,stroke:#ff9900,color:#fff;
  class AMP,COG,API,FN,AVP,SFN,STEP,KMS,DDB aws;
```

The draw workflow, exactly as it's defined in the template:

```mermaid
stateDiagram-v2
  direction LR
  [*] --> CheckFeasible
  CheckFeasible --> Impossible: feasible = false<br/>(Lean checks the Hall certificate)
  CheckFeasible --> Sample: feasible
  Sample --> LeanVerify: KMS-sealed in flight
  LeanVerify --> Seal: Santa.check_iff
  Seal --> [*]: per-giver KMS + SHA-256 commitment
  Impossible --> [*]
```

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/emoji/christmas_tree_3d.png" width="30" align="top" alt=""> A look around

<table>
  <tr>
    <td width="50%"><img src="docs/img/landing-problem.jpg" alt="Interactive demo: pull eight chits from a hat and see how often someone draws themselves"><br><sub><b>The problem, made interactive.</b> Pull chits from a hat a hundred times and watch about 63% of them fail (1 − 1/e).</sub></td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: light)" srcset="docs/img/landing-proof-light.jpg">
        <img src="docs/img/landing-proof.jpg" alt="The proof section: Lean source highlighted with Shiki next to a table of theorems and what each guarantees">
      </picture><br><sub><b>The proof.</b> The real Lean source, highlighted with the official grammar, next to what each theorem guarantees.</sub>
    </td>
  </tr>
  <tr>
    <td><img src="docs/img/landing-private.jpg" alt="The privacy section: Cedar policies next to a live 403 response"><br><sub><b>No peeking.</b> The Cedar policies and the 403 they produce.</sub></td>
    <td><img src="docs/img/tech.jpg" alt="The Technical breakdown page with a sticky table of contents"><br><sub><b>Technical breakdown.</b> One page covering sampling, proofs, sealing, data model and limits, each linked to its file.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/img/app-new.jpg" alt="The New exchange page: 'Fill the bowl.' on a cranberry band with gift and card-box illustrations"><br><sub><b>Fill the bowl.</b> Starting an exchange: budget, date, friends and family rules.</sub></td>
    <td><img src="docs/img/landing-aws.jpg" alt="The AWS section: ten service cards with official architecture icons"><br><sub><b>Lean all the way down.</b> The ten AWS services, each with its role.</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/emoji/card_file_box_3d.png" width="30" align="top" alt=""> What's in the repo

```text
proofs/                 Lean 4 project (no Mathlib)
  SantaProofs/Draw.lean     Valid, check_iff, checkHall_sound
  SantaProofs/Dropout.lean  splice_valid, splice_twoCycle_fails, splice_minimal
  Main.lean                 santa-check, the verified checker binary
backend/
  template.yaml         SAM: Cognito, HTTP API, Lambda, Step Functions, AVP, KMS, DynamoDB
  src/                  api, steps, engine (untrusted search), lean bridge, demo (judge login)
  policies/             Cedar schema and policies, prove.sh, Cedar Analysis output
  test/diff.test.mjs    differential test: JavaScript vs the Lean checker
web/                    Vite + React 19 + Salt design system
  src/Landing.jsx       home page          src/Tech.jsx      technical breakdown
  src/AppShell.jsx      the app            src/Widgets.jsx   interactive demos
docs/                   video script, README images
```

## <img src="web/public/assets/emoji/hot_beverage_3d.png" width="30" align="top" alt=""> Run it yourself

```bash
# 1. Proofs and the verified checker
cd proofs && lake build
echo "draw 4 1 0 3 2 0" | .lake/build/bin/santa-check
cp .lake/build/bin/santa-check ../backend/bin/

# 2. Backend (AWS SAM)
cd ../backend && sam build && sam deploy --guided

# 3. Web
cd ../web && npm i && npm run build   # put ApiUrl, Region, UserPoolClientId in dist/config.json
```

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/emoji/candle_3d.png" width="30" align="top" alt=""> Honest limits

- **Trust model.** Whoever controls the AWS account can change policies or use the KMS key. The guarantee is that the *organiser role inside the app* can't read the draw, and that the policy is proven to say so. A fully trustless Secret Santa needs cryptographic protocols ([Mauw, Radomirović & Ryan](https://link.springer.com/chapter/10.1007/978-3-662-45921-8_26); [ZK Secret Santa, 2025](https://arxiv.org/pdf/2501.06515)).
- **The splice leaks a little.** The person who inherits learns who the dropout was buying for. Pocket re-draws avoid that, at the cost of changing more cards.
- **Uniformity isn't proven in Lean.** Rejection sampling is uniform over valid draws by construction. Heavily constrained groups fall back to a randomised matching, which is valid but not uniform. Exact uniform sampling of constrained draws is #P-hard in general, because it means counting perfect matchings ([Valiant, 1979](https://sites.math.washington.edu/~billey/colombia/references/valiant.permanent.1979pdf.pdf)).
- **Email confirmation is skipped.** A Cognito pre-sign-up trigger auto-confirms emails so the demo works without SES production access.

## <img src="web/public/assets/emoji/crystal_ball_3d.png" width="30" align="top" alt=""> Prior art

- Liberti & Raimondi, *The Secret Santa Problem* (AAIM 2008)
- Mauw, Radomirović & Ryan, *Security Protocols for Secret Santa* (LNCS 7061)
- Chystiakov & Riabov, *ZK Secret Santa* (2025)
- Hall's marriage theorem, formalised in Mathlib as `Finset.all_card_le_biUnion_card_iff_exists_injective`

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/emoji/ribbon_3d.png" width="30" align="top" alt=""> Standing on the shoulders of giants

Almost nothing visual here was drawn from scratch. These are the open projects Sorted is built from:

| Project | Licence | Used for |
|---|---|---|
| [Lean 4](https://lean-lang.org) | Apache-2.0 | The proofs and the `santa-check` binary |
| [Cedar, cedar-spec and Cedar Analysis](https://github.com/cedar-policy) · [cvc5](https://cvc5.github.io) | Apache-2.0 · BSD-3 | Authorisation policies and their proof |
| [Salt design system](https://www.saltdesignsystem.com) by J.P. Morgan | Apache-2.0 | Every component, the light and dark themes, layout and icons |
| [Fluent Emoji 3D](https://github.com/microsoft/fluentui-emoji) by Microsoft | MIT | Every illustration, on the site and in this README |
| [aws-icons](https://github.com/MKAbuMattar/aws-icons) | MIT | The official AWS architecture service icons |
| [Shiki](https://shiki.style) with the official Lean 4 grammar and [Cedar grammar](https://github.com/cedar-policy/vscode-cedar) | MIT · Apache-2.0 | Code highlighting |
| [Motion](https://motion.dev) | MIT | Scroll-linked and layout animations |
| [liquid-glass-react](https://github.com/rdev/liquid-glass-react) | MIT | The liquid-glass navigation bar |
| [canvas-confetti](https://github.com/catdad/canvas-confetti) | ISC | Confetti when the draw succeeds and a card opens |
| Open Sans, PT Mono, [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) | OFL | Body text, code, and the wordmark |
| [Homemade Apple](https://fonts.google.com/specimen/Homemade+Apple) | Apache-2.0 | The handwritten names on the chits |
| React, Vite · AWS SDK for JavaScript v3 | MIT · Apache-2.0 | The app and its AWS calls |
| [shields.io](https://shields.io) · [Mermaid](https://mermaid.js.org) | CC0 · MIT | Badges and diagrams in this README |

The gift-box logo and the ribbon divider are our own drawings. The orange swoosh is a nod to AWS; it is not the AWS logo, which AWS's trademark guidelines say must not be altered or combined with other marks.

**AI tools used:** Claude Code (Anthropic) helped with research, the Lean proofs, the backend, the web app and this writeup. The team reviewed and ran all of the code.

<p align="center">
  <img src="web/public/assets/emoji/santa_claus_3d.png" width="56" alt=""><br>
  <b>Team:</b> Achu (build) · Aryan Kudwa (demo video)<br>
  <sub>Licence: MIT</sub>
</p>
