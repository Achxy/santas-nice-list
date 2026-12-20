<p align="center">
  <img src="web/public/assets/pixel/sorted-gift.svg" width="64" alt="Sorted pixel gift box">
</p>

<h1 align="center">Sorted · Secret Santa, proven.</h1>

<p align="center">
  Draw names with friends in different cities. Set the rules, share wishlists and handle a late dropout.<br>
  A checker proved in <b>Lean 4</b> validates each draw. <b>Cedar</b> lets each giver open only their own card.
</p>

<p align="center">
  <a href="https://main.d2iy5bthrwuq4c.amplifyapp.com"><b>Live site</b></a> ·
  <a href="https://main.d2iy5bthrwuq4c.amplifyapp.com/#/app/judge"><b>Test as a judge</b></a> ·
  <a href="https://main.d2iy5bthrwuq4c.amplifyapp.com/#/app/new"><b>Start your own group</b></a> ·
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
  <a href="https://main.d2iy5bthrwuq4c.amplifyapp.com/#/app/judge"><img src="docs/img/pixel/village.gif" width="100%" alt="The animated winter village above the exchange, with snow falling on the cottages"></a>
</p>

## <img src="web/public/assets/emoji/balance_scale_3d.webp" height="31" align="top" alt=""> Try it as a judge

[Open judge mode](https://main.d2iy5bthrwuq4c.amplifyapp.com/#/app/judge) to play every part in one exchange. You can use fictional names and skip sign-up.

<p align="center"><a href="https://main.d2iy5bthrwuq4c.amplifyapp.com/#/app/judge"><img src="docs/img/pixel/workshop.gif" width="576" alt="Santa and an elf work on the exchange list as you fill it in"></a></p>

1. **Start** with your name and **3–5 players**, including you. Give the exchange a name if you like.
2. Under **People**, keep the suggested names and gift ideas or write your own.
3. Under **Rules**, the map starts with one blocked direction. Pick a giver and a recipient on the map or use **Names**. Choose **Both ways** to keep a pair apart. **Clear all rules** removes the extra restrictions. Nobody can draw themselves.
4. Under **Gifts**, set a budget per person in rupees and an exchange date.
5. **Review** the list, then select **Create judge group**. Only now does [`POST /demo`](backend/src/demo.mjs) create a separate Cognito account for each seat.

<p align="center"><img src="docs/img/pixel/players.gif" width="400" alt="Five animated player sprites from the judge seat selector"></p>

| | Try this | What to look for |
|:---:|---|---|
| <img src="web/public/assets/pixel/aws/steps.svg" width="40" alt=""> | **Run the draw** | Start as the organiser. Follow the permission check, then the four AWS Step Functions stages. |
| <img src="web/public/assets/pixel/aws/lean.svg" width="40" alt=""> | **Replay steps** | Select **Verify** to inspect the recorded Lean check. Replay uses the saved timings and leaves every card untouched. |
| <img src="web/public/assets/pixel/aws/lock.svg" width="40" alt=""> | **Try to peek** | Ask for a different player’s card. Amazon Verified Permissions returns `DENY` and the API responds with **HTTP 403**. |
| <img src="web/public/assets/pixel/letter.svg" width="40" alt=""> | **Open my card** | Switch to that player under the village. The same card now opens with the recipient’s name and wishes. |

## <img src="web/public/assets/pixel/gift.svg" height="31" align="top" alt=""> Start a group with friends

<img align="right" src="docs/img/pixel/mailbox.gif" width="128" alt="Animated mailbox from the private card screen">

[Create a personal exchange](https://main.d2iy5bthrwuq4c.amplifyapp.com/#/app/new) for at least three players. You can play too or organise from the sidelines. Enter a different email address for each friend, check the starting rule and set the budget and date.

**At review**, sign in or create an account. New users confirm their email with the code <img src="web/public/assets/aws/AmazonCognito.svg" width="18" align="top" alt=""> Amazon Cognito sends to their inbox. Check the list again and choose **Create exchange**.

Select **Copy invitation link** and send it to the group yourself. Sorted sends no automatic invitations. Friends open the link, sign in with the address you entered and add their own wishes. The organiser runs the draw when everyone is ready. Return to [My groups](https://main.d2iy5bthrwuq4c.amplifyapp.com/#/app) to find the exchange again.

## <img src="web/public/assets/emoji/detective_3d.webp" height="31" align="top" alt=""> The problem

In college, everyone picked a chit from the same bowl. Five Decembers later the class is scattered across Bengaluru, Delhi, Pune and Kochi. If one friend shuffles a spreadsheet, that friend sees the whole draw. [Deccan Herald covered the tradition](https://www.deccanherald.com/india/karnataka/bengaluru/a-little-mystery-lot-fun-2379906), and [NPR followed what happened to exchanges at scale](https://www.npr.org/2024/12/23/nx-s1-5235596/reddit-secret-santa-gift-exchange-christmas).

Choose [**The problem** on the home page](https://main.d2iy5bthrwuq4c.amplifyapp.com/#s-problem) to try these examples. The elf explains the result of each pull, rule change or dropout.

| | What went wrong? | What Sorted does |
|:---:|---|---|
| <img width="42" src="web/public/assets/emoji/love_letter_3d.webp" alt=""> | **Someone draws themselves.** For eight friends, just 14,833 of 40,320 shuffles avoid every self-gift. | Rejects a shuffle if anyone gets their own name, draws a blocked recipient or receives twice. |
| <img width="42" src="web/public/assets/emoji/puzzle_piece_3d.webp" alt=""> | **Family rules collide.** Asha and Bilal can each give only to Chitra. | Names the stuck group. Two givers need at least two possible recipients between them. |
| <img width="42" src="web/public/assets/emoji/airplane_3d.webp" alt=""> | **Kabir drops out.** Achu drew Kabir and Kabir drew Meera. | Redirects Achu’s gift to Meera if that pair is allowed. Everyone else keeps their card. |

### <img src="web/public/assets/pixel/scarf.svg" height="26" align="top" alt=""> When one new card won’t do

```mermaid
flowchart LR
  subgraph Before
    A[Achu] --> K[Kabir] --> M[Meera]
  end
  subgraph After["After Kabir leaves"]
    B[Achu] --> N[Meera]
  end
  Before -.->|One card changes| After
```

If Kabir and Achu drew each other, the shortcut would leave Achu buying for himself. A family rule can also block the replacement. The [repair algorithm](backend/src/engine.mjs) starts with three remaining givers and widens the search as needed. If it finds a solution, Lean checks the whole remaining draw and the API re-encrypts only the changed cards.

At least three players must remain. If the search fails, the API reports that it couldn’t repair the draw. After a repair, ask everyone to reopen their cards. The group sees how many changed, while the new pairings stay private.

## <img src="web/public/assets/tech/lean.svg" height="26" align="top" alt=""> What Lean proves

The [rule preview](web/src/LeanPreview.jsx) shows the proposition for the people and exclusions you choose. JavaScript checks feasibility as you edit. During the real draw, Lambda runs [`santa-check`](proofs/Main.lean), the native checker compiled from Lean 4.

```lean
structure Valid (forb : Fin n → Fin n → Bool) (f : Fin n → Fin n) : Prop where
  noSelf : ∀ i, f i ≠ i
  noForb : ∀ i, forb i (f i) = false
  inj    : ∀ i j, f i = f j → i = j
```

| Proof | Guarantee |
|---|---|
| [`Santa.check_iff`](proofs/SantaProofs/Draw.lean) | The checker accepts exactly the valid draws. Each person gives once, nobody receives twice and every exclusion holds. |
| [`Santa.checkHall_sound`](proofs/SantaProofs/Draw.lean) | If the checker accepts a shortage of recipients for a group of givers, no valid draw exists. This is the necessary direction of Hall’s marriage theorem. |
| [`splice_valid` and `splice_minimal`](proofs/SantaProofs/Dropout.lean) | If the replacement is allowed and avoids a self-gift, the remaining draw is valid and every other giver keeps their recipient. |
| [`splice_twoCycle_fails`](proofs/SantaProofs/Dropout.lean) | Removing one person from a mutual swap by that shortcut gives the other person their own name. |

```mermaid
flowchart LR
  F{Matching exists?} -->|Yes| S[Sample a draw]
  S --> V{Lean accepts?}
  V -->|Yes| K[Seal the cards]
  V -->|No| X[Stop the draw]
  F -->|No| H[Check Hall certificate]
  H --> R[Report the conflict]
```

**How random is the draw?** The [Node.js engine](backend/src/engine.mjs) shuffles with `crypto.randomInt`. Rejection sampling is uniform over valid draws and takes about 2.7 tries on average without extra rules for a large group. After 20,000 unsuccessful shuffles, the engine falls back to randomised matching. Lean checks validity in either case. The fallback has no uniformity guarantee.

## <img src="web/public/assets/emoji/cloud_3d.webp" height="31" align="top" alt=""> Follow a draw through AWS

<img src="web/public/assets/aws/AWSAmplify.svg" width="18" align="top" alt=""> AWS Amplify hosts the React app. The [SAM template](backend/template.yaml) defines the backend in Mumbai (`ap-south-1`). Requests pass through <img src="web/public/assets/aws/AmazonAPIGateway.svg" width="18" align="top" alt=""> API Gateway. The [draw journey](web/src/DrawJourney.jsx) shows stage durations, operation counts and timings [recorded by the backend](backend/src/draw-trace.mjs). The trace omits operation arguments and results.

```mermaid
flowchart LR
  U([Browser]) -->|Site| A[Amplify Hosting]
  U -->|Sign in| C[Cognito]
  U -->|ID token| G[API Gateway]
  G --> L[API Lambda]
  L --> P[Verified Permissions]
  L -->|Run draw| W[Step Functions]
  W --> T[Draw Lambda + Lean]
  L --> D[(DynamoDB)]
  T --> D
  L --> K[AWS KMS]
  T --> K
```

| | Stage | What happens |
|:---:|---|---|
| <img src="web/public/assets/aws/AmazonVerifiedPermissions.svg" width="38" alt=""> | **Authorise** | API Gateway validates the Cognito token. Amazon Verified Permissions checks that the caller organises this group before the API starts the Express workflow. |
| <img src="web/public/assets/aws/AWSStepFunctions.svg" width="38" alt=""> | **Check rules** | Step Functions invokes Lambda to look for a matching. If the rules prevent one, Lean checks the reported conflict and the workflow ends without issuing cards. |
| <img src="web/public/assets/tech/nodejs.svg" width="38" alt=""> | **Shuffle** | Node.js proposes a draw. AWS KMS encrypts it before it passes to the next stage. |
| <img src="web/public/assets/aws/AWSLambda.svg" width="38" alt=""> | **Verify** | Lambda decrypts the proposal and runs the Lean checker. A rejection stops the workflow before cards are written. |
| <img src="web/public/assets/aws/AWSKeyManagementService.svg" width="38" alt=""> | **Seal cards** | KMS encrypts each recipient index with the group ID and giver’s email as context. <img src="web/public/assets/aws/AmazonDynamoDB.svg" width="18" align="top" alt=""> DynamoDB stores the sealed cards and the draw fingerprint. |

**Replay steps** plays the recorded run. **Run a fresh draw** replaces the current cards and produces a new [SHA-256 fingerprint](https://main.d2iy5bthrwuq4c.amplifyapp.com/#/tech/commit). Save the fingerprint to spot a later redraw. A dropout repair leaves the original draw’s fingerprint on display.

## <img src="docs/img/cedar.svg" height="26" align="top" alt=""> Who can open a card?

<img align="right" width="102" src="web/public/assets/santa/shy-deer.svg" alt="A reindeer covers its eyes with its hooves">

The [assignment API](backend/src/api.mjs) checks the authenticated user against [these Cedar rules](backend/policies/santa.cedar) before requesting decryption from KMS. Organising the exchange gives you permission to run a draw or record a dropout. Only the giver may open a card.

```cedar
permit (principal, action == Santa::Action::"ReadAssignment", resource)
when { resource.giver == principal };

forbid (principal, action == Santa::Action::"ReadAssignment", resource)
unless { resource.giver == principal };
```

[The Cedar Analysis report](backend/policies/proof-output.txt) shows that the rules for `ReadAssignment` match the [giver-only specification](backend/policies/no-peeking.cedar). It also finds a counterexample for the [policy that lets organisers peek](backend/policies/buggy-organiser-peeks.cedar).

```mermaid
sequenceDiagram
  actor U as Signed-in player
  participant L as API Lambda
  participant P as Verified Permissions
  participant K as AWS KMS
  U->>L: Request Meera’s card
  L->>P: Authorise ReadAssignment
  alt Player is Meera
    P-->>L: ALLOW
    L->>K: Decrypt with group ID and giver
    K-->>L: Recipient index
    L-->>U: Recipient and wishlist
  else Another player or organiser
    P-->>L: DENY
    L-->>U: HTTP 403
  end
```

Group members and the organiser can see the roster, email addresses, rules and who has added wishes. The app reveals the recipient and their wishes to the giver. Lambda handles plaintext during the draw, card reads and repairs. This design trusts the AWS backend, and a small group with enough exclusions may still be able to deduce a pairing.

## <img src="web/public/assets/tech/books.png" height="31" align="top" alt=""> From the papers to the code

[Explore the technical breakdown](https://main.d2iy5bthrwuq4c.amplifyapp.com/#/tech/reading). Each of five papers has a short explanation, a typeset equation, an AWS diagram and the implementation it informed.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://www.lix.polytechnique.fr/~liberti/sesan.pdf#page=4"><img src="web/public/assets/tech/papers/cycles.png" alt="A graph of four participants and alternative directed gift cycles"></a><br>
      <b>Who gives to whom?</b> Figure 1 in Liberti and Raimondi’s <a href="https://www.lix.polytechnique.fr/~liberti/sesan.pdf">The Secret Santa Problem</a> (AAIM 2008). Sorted gives each player exactly one outgoing and one incoming gift.
    </td>
    <td width="50%" valign="top">
      <a href="https://arxiv.org/pdf/2407.01688#page=4"><img src="web/public/assets/tech/papers/testing.png" alt="Cedar’s test harness compares decisions from a Lean model and production code"></a><br>
      <b>Do both implementations agree?</b> Figure 2 in <a href="https://arxiv.org/abs/2407.01688">How We Built Cedar</a>. Our differential test compares JavaScript and Lean on the same random cases.
    </td>
  </tr>
</table>

- **Privacy.** Mauw, Radomirović and Ryan’s [*Security Protocols for Secret Santa*](https://orbilu.uni.lu/handle/10993/25936) (LNCS 7061) and Chystiakov and Riabov’s [*ZK Secret Santa*](https://arxiv.org/abs/2501.06515) (2025) examine private exchanges. Sorted uses KMS and access control. It implements no zero-knowledge protocol.
- **Authorisation.** Shah’s [Lean formalisation](https://bhaktishh.github.io/papers/popl-24-src-abs.pdf) and Cutler et al.’s [Cedar paper](https://arxiv.org/abs/2403.04651) explain why an applicable forbid overrides a permit. See the AWS posts on [verification-guided development](https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development) and [Cedar Analysis](https://aws.amazon.com/blogs/opensource/introducing-cedar-analysis-open-source-tools-for-verifying-authorization-policies).
- **Feasibility.** Mathlib formalises Hall’s marriage theorem as `Finset.all_card_le_biUnion_card_iff_exists_injective`. The [Sorted proofs](proofs) check the shortage certificate directly without a Mathlib dependency.

## <img src="web/public/assets/emoji/card_file_box_3d.webp" height="31" align="top" alt=""> Find your way around the repo

| | Area | Where to start |
|:---:|---|---|
| <img src="web/public/assets/tech/react.svg" width="33" alt=""> | [Web app](web) | [Account](web/src/Account.jsx), [setup](web/src/NewGroup.jsx), [rules](web/src/GiftRules.jsx) and [exchange](web/src/Exchange.jsx) are connected by [AppShell.jsx](web/src/AppShell.jsx). |
| <img src="web/public/assets/tech/vite.svg" width="33" alt=""> | [Interactive explainers](web/src/Landing.jsx) | [Widgets](web/src/Widgets.jsx) and the [research shelf](web/src/Research.jsx) appear on the home page and in the [technical breakdown](web/src/Tech.jsx). |
| <img src="web/public/assets/tech/javascript.svg" width="33" alt=""> | [Backend](backend/src) | [API](backend/src/api.mjs), [judge accounts](backend/src/demo.mjs), [draw stages](backend/src/steps.mjs), [matching and repairs](backend/src/engine.mjs) and the [Lean bridge](backend/src/lean.mjs). |
| <img src="web/public/assets/pixel/aws/check.svg" width="33" alt=""> | [Verification](backend/test) | [Lean proofs](proofs), [Cedar policies](backend/policies), [differential tests](backend/test/diff.test.mjs) and [web tests](web/test). |
| <img src="web/public/assets/tech/camera.png" width="33" alt=""> | [Demo materials](docs) | The [video script](docs/VIDEO.md) and [project artwork](docs/img). |

## <img src="web/public/assets/tech/laptop.png" height="31" align="top" alt=""> Run it yourself

From the repository root, use Node.js 22.15+ and npm. The tests below use local examples and simulated AWS calls.

```bash
npm ci --prefix web
node --test web/test/*.test.mjs backend/test/demo-config.test.mjs backend/test/draw-trace.test.mjs
npm run dev --prefix web
```

The checked-in [public config](web/public/config.json) points to the hosted backend. Creating a group from the local site uses that deployment unless you change the config.

### <img src="web/public/assets/pixel/list.svg" height="26" align="top" alt=""> Check the proofs locally

Install the [pinned Lean toolchain](proofs/lean-toolchain) and use Lake. Set `SANTA_CHECK` to the local binary to leave the packaged Linux executable intact.

```bash
(cd proofs && lake build)
echo "draw 4 1 0 3 2 0" | proofs/.lake/build/bin/santa-check
SANTA_CHECK="$PWD/proofs/.lake/build/bin/santa-check" node backend/test/diff.test.mjs 1000
```

[CI](.github/workflows/proofs.yml) builds the checker and exercises 1,000 random cases. To reproduce the policy comparison, install `cedar-lean-cli` and `cvc5` on your path, then run [`bash backend/policies/prove.sh`](backend/policies/prove.sh).

### <img src="web/public/assets/aws/AWSCloudFormation.svg" height="26" align="top" alt=""> Deploy your own stack

The SAM template targets Node.js 22 and Linux x86-64. Use the bundled [Lambda checker](backend/bin/santa-check) or build a compatible executable from the proofs. With the AWS SAM CLI and credentials for your own account, run `sam build` and `sam deploy --guided` from `backend/`. This creates AWS resources that may incur charges.

Map the stack outputs `ApiUrl`, `Region` and `UserPoolClientId` to `apiUrl`, `region` and `userPoolClientId` in `web/public/config.json`. Run `npm run build --prefix web` from the repository root and publish `web/dist/` to Amplify Hosting.

## <img src="web/public/assets/emoji/scroll_3d.webp" height="31" align="top" alt=""> Credits and licences

| Project | Licence | Used for |
|---|---|---|
| [Devicon](https://github.com/devicons/devicon) | [MIT](web/public/assets/tech/devicon-LICENSE.txt) | Node.js, JavaScript, React and Vite marks |
| [Lean 4](https://lean-lang.org) | Apache-2.0 | The proofs and the `santa-check` binary |
| [Cedar, cedar-spec and Cedar Analysis](https://github.com/cedar-policy) · [cvc5](https://cvc5.github.io) | Apache-2.0 · BSD-3 | Authorisation policies and their proof |
| [Salt design system](https://www.saltdesignsystem.com) by J.P. Morgan | Apache-2.0 | UI components, light and dark themes, layout and icons |
| [Fluent Emoji 3D](https://github.com/microsoft/fluentui-emoji) by Microsoft | MIT | Emoji on the site and README section icons |
| [aws-icons](https://github.com/MKAbuMattar/aws-icons) | MIT | The official AWS architecture service icons, on the site and in this README |
| [Shiki](https://shiki.style) with the official Lean 4 grammar and [Cedar grammar](https://github.com/cedar-policy/vscode-cedar) | MIT · Apache-2.0 | Code highlighting |
| [Beautiful Mermaid](https://github.com/lukilabs/beautiful-mermaid) | MIT | Builds the AWS flow diagrams below the equations on both research pages |
| [Motion](https://motion.dev) | MIT | Scroll-linked and layout animations |
| [liquid-glass-react](https://github.com/rdev/liquid-glass-react) | MIT | The liquid-glass navigation bar |
| [canvas-confetti](https://github.com/catdad/canvas-confetti) | ISC | Confetti when the draw succeeds and a card opens |
| Open Sans, PT Mono, [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) | OFL | Body text, code, and the wordmark |
| [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) | OFL | Workshop headings and controls |
| [Homemade Apple](https://fonts.google.com/specimen/Homemade+Apple) | Apache-2.0 | The handwritten names on the chits |
| React, Vite · AWS SDK for JavaScript v3 | MIT · Apache-2.0 | The app and its AWS calls |
| [shields.io](https://shields.io) · [Mermaid](https://mermaid.js.org) | CC0 · MIT | README badges and diagram syntax |

The workshop uses [Lined Paper by Are Sundnes](https://transparenttextures.com/lined-paper.html) and [Felt by Atle Mo](https://www.transparenttextures.com/felt.html) from Subtle Patterns via Transparent Textures. The [AWS logo](https://commons.wikimedia.org/wiki/File:Amazon_Web_Services_Logo.svg) appears on Santa’s laptop. [KaTeX](https://katex.org/) renders the equations from the papers. Meera, Diya and Rohan are fictional examples with generated portraits.

The [workshop](web/src/PixelWorkshop.jsx), [village](web/src/ExchangeVillage.jsx), [players](web/src/PlayerSprite.jsx), [mailbox](web/src/GiftMailbox.jsx) and [pixel icons](web/public/assets/pixel) are original artwork for Sorted. The Lean wordmark comes from [Lean](https://lean-lang.org/). The Cedar logo is from [cedar-policy/cedar](https://github.com/cedar-policy/cedar) (Apache-2.0). The [gift-box logo](web/public/assets/pixel/sorted-gift.svg) and [ribbon divider](docs/img/divider.svg) are our own drawings. The orange swoosh is a nod to AWS and is separate from the AWS logo.

## <img src="web/public/assets/emoji/busts_in_silhouette_3d.webp" height="31" align="top" alt=""> Team

| Photo | Name | LinkedIn | Website |
|:---:|---|---|---|
| [<img src="docs/img/team/achyuth.jpg" width="84" alt="Achyuth Jayadevan">](https://github.com/Achxy) | **Achyuth Jayadevan** | [<img alt="LinkedIn: achyuthjayadevan" src="https://img.shields.io/badge/LinkedIn-achyuthjayadevan-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white">](https://www.linkedin.com/in/achyuthjayadevan/) | [<img alt="achyuth.dev" src="https://img.shields.io/badge/achyuth.dev-visit-b3261e?style=for-the-badge&logo=googlechrome&logoColor=white">](https://achyuth.dev/) |
| [<img src="docs/img/team/aryan.webp" width="84" alt="Aryan Kudva">](https://www.aryankudva.com/) | **Aryan Kudva** | [<img alt="LinkedIn: aryan-kudva" src="https://img.shields.io/badge/LinkedIn-aryan--kudva-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white">](https://www.linkedin.com/in/aryan-kudva) | [<img alt="aryankudva.com" src="https://img.shields.io/badge/aryankudva.com-visit-1f4d3a?style=for-the-badge&logo=googlechrome&logoColor=white">](https://www.aryankudva.com/) |

<p align="center"><sub><a href="LICENSE">MIT licence</a></sub></p>
