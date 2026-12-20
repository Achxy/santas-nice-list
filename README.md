<p align="center">
  <img src="web/public/assets/pixel/sorted-gift.svg" width="100" alt="Sorted pixel gift box with a gold bow">
</p>

<h1 align="center">Sorted · Secret Santa, proven.</h1>

<p align="center">
  A Secret Santa for friends who have moved to different cities.<br>
  A checker proved in <b>Lean 4</b> validates the draw. <b>AWS KMS</b> seals each card, and <b>Cedar</b> lets only its giver open it.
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
  <a href="https://github.com/Achxy/santas-nice-list/actions/workflows/proofs.yml"><img alt="Proof checks" src="https://github.com/Achxy/santas-nice-list/actions/workflows/proofs.yml/badge.svg?branch=main"></a>
  <img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-e2b54a?style=flat-square">
</p>

<p align="center">
  Built for <a href="https://www.wemakedevs.org/aws/winter">AWS Winter Hacks 2026</a> (WeMakeDevs × AWS Builder Center), idea brief <i>"Secret Santa, Sorted"</i>.
</p>

<p align="center">
  <a href="https://main.d2iy5bthrwuq4c.amplifyapp.com"><img src="docs/img/landing.jpg" width="900" alt="Secret Santa, proven. Handwritten chits fan out below the two ways to start an exchange."></a>
</p>

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/aws/AmazonCognito.svg" width="30" align="top" alt=""> Judges, start here

[Test as a judge](https://main.d2iy5bthrwuq4c.amplifyapp.com/#/app/judge) to play every part in a Secret Santa. No sign-up needed. Enter your name and pick **3–5 players**, including yourself. Keep the suggested names and wishes or write your own.

<p align="center"><a href="https://main.d2iy5bthrwuq4c.amplifyapp.com/#/app/judge"><img src="docs/img/pixel/workshop.gif" width="480" alt="Santa checks the list while the elf delivers the next slip of paper"></a></p>

Under **Rules**, choose a giver and a recipient on the map to block that direction. **Both ways** keeps a pair apart. **Clear all rules** removes the starter rule. As you edit, the [Lean preview](web/src/LeanPreview.jsx) builds the proposition line by line.

Set a budget and a date, then choose **Create judge group**. [`POST /demo`](backend/src/demo.mjs) creates a separate Amazon Cognito account for each seat. The screenshots below use a local example with five friends.

<p align="center"><img src="docs/img/app-seats.jpg" width="100%" alt="The snowy village and judge seats for Achu, Meera, Aryan, Diya and Rohan"></p>

<table>
  <tr>
    <td width="33%" valign="top">
      <img src="web/public/assets/aws/AWSStepFunctions.svg" width="40" alt="AWS Step Functions"><br>
      <b>1. Run the draw</b><br>
      Start as the organiser. Follow the permission check and four Step Functions stages. Select <b>Verify</b> to see where Lambda runs Lean.
    </td>
    <td width="33%" valign="top">
      <img src="web/public/assets/aws/AWSKeyManagementService.svg" width="40" alt="AWS KMS"><br>
      <b>2. Open my card</b><br>
      KMS decrypts your card. In this example, Achu drew Aryan and sees his wish for a pocket sketchbook.
    </td>
    <td width="33%" valign="top">
      <img src="web/public/assets/aws/AmazonVerifiedPermissions.svg" width="40" alt="Amazon Verified Permissions"><br>
      <b>3. Try to peek</b><br>
      Ask for Meera’s card. Verified Permissions denies the request. The API returns <code>403</code> and names the Cedar policy.
    </td>
  </tr>
  <tr>
    <td><img src="docs/img/app-draw.jpg" alt="The organiser’s mailbox and Run the draw button"></td>
    <td><img src="docs/img/app-card.jpg" alt="Achu’s card shows Aryan’s wish and an ALLOW decision"></td>
    <td><img src="docs/img/app-peek.jpg" alt="HTTP 403 from the nobody-else-reads-assignments policy"></td>
  </tr>
</table>

<p align="center"><img src="docs/img/pixel/players.gif" width="320" alt="The five player sprites take turns being selected"></p>

**Switch seats.** Select the player whose card you just tried to open. Choose **Open my card** again. This time it opens because each seat uses its own Cognito token.

### <img src="web/public/assets/aws/AmazonCognito.svg" width="24" align="top" alt=""> Start your own group

<img align="right" src="docs/img/pixel/mailbox.gif" width="122" alt="A sealed card arrives in the snowy mailbox">

[Start your own group](https://main.d2iy5bthrwuq4c.amplifyapp.com/#/app/new) with at least three players. You can play or just organise. Enter a different email for each friend. At **Review**, sign in or create an account. New players confirm their email with a code from Amazon Cognito.

Choose **Create exchange**, then **Copy invitation link** and share it yourself. Friends sign in with the address you entered and add their own wishes. Return to [My groups](https://main.d2iy5bthrwuq4c.amplifyapp.com/#/app) to run the draw or open your card.

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/pixel/letter.svg" height="31" align="top" alt=""> The problem

In Indian colleges the game is chits in a bowl, a week of secret gifts and a reveal at the Christmas party ([Deccan Herald, 2012](https://www.deccanherald.com/india/karnataka/bengaluru/a-little-mystery-lot-fun-2379906)). Five years later the same class is spread across Bengaluru, Delhi, Pune and Kochi. There's no bowl, so somebody "just does the draw", and that person knows everything.

Big platforms find this hard too. RedditGifts once matched more than 250,000 people and was shut down in 2021. Imgur dropped its Secret Santa in 2024, citing privacy concerns ([NPR, 2024](https://www.npr.org/2024/12/23/nx-s1-5235596/reddit-secret-santa-gift-exchange-christmas)).

[Try the three ways a draw can go wrong](https://main.d2iy5bthrwuq4c.amplifyapp.com/#s-problem). Pull eight chits, change a family rule or remove a player. An elf explains who is stuck and why.

| What goes wrong | Example | What Sorted does | Guarantee |
|---|---|---|---|
| Someone draws their own name | Only 14,833 of 40,320 shuffles work for eight people | Rejects self-gifts and duplicate recipients | Lean `Santa.check_iff` |
| Family rules make the draw impossible | Asha and Bilal can both give only to Chitra | Names the givers who have too few recipients | Lean `Santa.checkHall_sound` |
| Someone drops out | Achu drew Aryan, who drew Meera | Changes one card if Achu may give to Meera | Lean `Santa.Dropout.splice_valid` |
| The organiser tries to peek | A shared spreadsheet exposes every pairing | Asks Verified Permissions before decrypting any card for a reader | Cedar Analysis checks the giver-only rule |

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/aws/AWSLambda.svg" width="30" align="top" alt=""> <img src="web/public/assets/tech/lean.svg" height="25" align="top" alt=""> Draws checked in Lean 4

[Draw.lean](proofs/SantaProofs/Draw.lean) defines a valid draw and [Dropout.lean](proofs/SantaProofs/Dropout.lean) proves when a single replacement works. The proofs use Lean 4 without Mathlib. Here are the specification and the main theorem statements, with parameters abbreviated.

```lean
structure Valid (forb : Fin n → Fin n → Bool) (f : Fin n → Fin n) : Prop where
  noSelf : ∀ i, f i ≠ i                 -- nobody draws themselves
  noForb : ∀ i, forb i (f i) = false    -- respects family rules
  inj    : ∀ i j, f i = f j → i = j     -- one gift each

theorem check_iff : check forb f = true ↔ Valid forb f
theorem checkHall_sound (h : checkHall forb A = true) : ¬ ∃ f, Valid forb f

theorem splice_valid … (hno2 : f x ≠ g) (hallow : forb g (f x) = false) :
    ValidOn (S.erase x) forb (splice f x g)
theorem splice_twoCycle_fails (h : f x = g) : splice f x g g = g
theorem splice_minimal (hy : y ≠ g) : splice f x g y = f y
```

**Certificate checking.** [The Node.js engine](backend/src/engine.mjs) proposes a draw or identifies a set of givers with too few possible recipients. Lambda runs [`santa-check`](proofs/Main.lean), the compiled Lean checker. It checks the proposed pairs or the shortage certificate. A rejected draw stops before the workflow writes any cards.

<p align="center">
  <a href="docs/diagrams/checker.mmd"><img src="docs/diagrams/checker.svg" width="100%" alt="Node.js proposes a draw or a shortage certificate. Lean checks the result before KMS seals the cards or Lambda reports the conflict."></a>
</p>

**How random is it?** The engine uses `crypto.randomInt` for a Fisher–Yates shuffle. Rejection sampling gives each valid draw the same probability. Without extra restrictions, a large group needs about 2.7 attempts on average. After 20,000 unsuccessful tries, a randomised matching algorithm takes over. Lean still checks validity, but the fallback has no uniformity guarantee.

**Differential testing.** We adapted [AWS’s approach to testing Cedar](https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development). In one run, the [JavaScript and Lean checkers](backend/test/diff.test.mjs) agreed on all 3,000 cases.

```console
$ SANTA_CHECK="$PWD/proofs/.lake/build/bin/santa-check" node backend/test/diff.test.mjs 3000
{"instances":3000,"checkerAgreement":3000,"drawsVerified":2651,
 "impossibilityCertificatesVerified":349,"splices":1765,"pocketRedraws":612}
```

### <img src="web/public/assets/aws/AWSLambda.svg" width="24" align="top" alt=""> When someone drops out

Suppose Achu drew Aryan and Aryan drew Meera. If Aryan leaves, Achu takes over Meera’s gift. Only Achu needs a new card.

<p align="center">
  <a href="docs/diagrams/dropout.mmd"><img src="docs/diagrams/dropout.svg" width="700" alt="Achu was giving to Aryan, and Aryan to Meera. After Aryan leaves, Achu gives directly to Meera."></a>
</p>

If Aryan drew Achu, that shortcut would leave Achu buying for himself (`splice_twoCycle_fails`). A family rule can also block the replacement. [The repair algorithm](backend/src/engine.mjs) then tries to reshuffle three remaining givers and widens the search as needed. At least three players must remain.

Lean checks the repaired draw. [The API](backend/src/api.mjs) re-encrypts only changed cards, and the group sees how many changed. Ask everyone to reopen their cards. If no repair is found, the organiser can decide whether to run a fresh draw.

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="docs/img/cedar.svg" height="30" align="top" alt="Cedar"> <img src="web/public/assets/aws/AmazonVerifiedPermissions.svg" width="30" align="top" alt="Amazon Verified Permissions"> <img src="web/public/assets/aws/AWSKeyManagementService.svg" width="30" align="top" alt="AWS KMS"> Private cards with Cedar and AWS

- **AWS KMS** encrypts each assignment, with the group ID and the giver’s email as the **encryption context**. The draw stays sealed even while it moves between Step Functions states.
- **Amazon Verified Permissions** checks each card request against the [Cedar policies](backend/policies/santa.cedar).

```cedar
permit (principal, action == Santa::Action::"ReadAssignment", resource)
when   { resource.giver == principal };
forbid (principal, action == Santa::Action::"ReadAssignment", resource)
unless { resource.giver == principal };   // organiser included
```

- **[Cedar Analysis](https://aws.amazon.com/blogs/opensource/introducing-cedar-analysis-open-source-tools-for-verifying-authorization-policies)** compares the policy set against the [giver-only specification](backend/policies/no-peeking.cedar). The [proof report](backend/policies/proof-output.txt) confirms that they agree for every `ReadAssignment` request.

  ```
  | User | ReadAssignment | Assignment | pset1 is equivalent to pset2 |
  ```

  It also catches a tempting "organiser can see the draw" policy and gives a counterexample ([`buggy-organiser-peeks.cedar`](backend/policies/buggy-organiser-peeks.cedar)).
- **Draw fingerprint.** The workflow hashes the pairs with a fresh random salt and publishes the [SHA-256 fingerprint](https://main.d2iy5bthrwuq4c.amplifyapp.com/#/tech/commit). KMS encrypts the salt. Save the fingerprint to spot a redraw. A dropout repair leaves the original fingerprint in place.

Here’s what happens when Meera opens a card.

<p align="center">
  <a href="docs/diagrams/access.mmd"><img src="docs/diagrams/access.svg" width="100%" alt="API Gateway authenticates Meera. Verified Permissions allows her own request, then Lambda calls KMS. A request for another player’s card ends at HTTP 403."></a>
</p>

**Who can see what?** Members and the organiser can see the roster, email addresses, rules and who has added wishes. Only the giver can request the recipient’s name and wishes through the card API. Lambda handles plaintext during draws, repairs and authorised reads. Sorted trusts that backend. In a small group, enough exclusions can still make a pairing obvious.

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/aws/AmazonAPIGateway.svg" width="30" align="top" alt=""> <img src="web/public/assets/aws/AmazonDynamoDB.svg" width="30" align="top" alt=""> Built on AWS

AWS Amplify hosts the site. One [SAM template](backend/template.yaml) defines the serverless backend in Mumbai (`ap-south-1`).

<table>
  <tr>
    <td align="center" width="20%"><img src="web/public/assets/aws/AWSAmplify.svg" width="44" alt=""><br><b>Amplify Hosting</b><br><sub>Serves the web app</sub></td>
    <td align="center" width="20%"><img src="web/public/assets/aws/AmazonCognito.svg" width="44" alt=""><br><b>Cognito</b><br><sub>Email codes and separate judge seats</sub></td>
    <td align="center" width="20%"><img src="web/public/assets/aws/AmazonAPIGateway.svg" width="44" alt=""><br><b>API Gateway</b><br><sub>HTTP API with a Cognito JWT authoriser</sub></td>
    <td align="center" width="20%"><img src="web/public/assets/aws/AWSLambda.svg" width="44" alt=""><br><b>Lambda</b><br><sub>Node 22 handlers and the Lean binary</sub></td>
    <td align="center" width="20%"><img src="web/public/assets/aws/AWSStepFunctions.svg" width="44" alt=""><br><b>Step Functions</b><br><sub>Express workflow for each draw</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="web/public/assets/aws/AmazonVerifiedPermissions.svg" width="44" alt=""><br><b>Verified Permissions</b><br><sub>Cedar decides every read</sub></td>
    <td align="center"><img src="web/public/assets/aws/AWSKeyManagementService.svg" width="44" alt=""><br><b>KMS</b><br><sub>Per-giver sealing and the commitment salt</sub></td>
    <td align="center"><img src="web/public/assets/aws/AmazonDynamoDB.svg" width="44" alt=""><br><b>DynamoDB</b><br><sub>Groups, members, wishlists, sealed cards</sub></td>
    <td align="center"><img src="web/public/assets/aws/AWSCloudFormation.svg" width="44" alt=""><br><b>CloudFormation / SAM</b><br><sub>Backend in one template</sub></td>
    <td align="center"><img src="web/public/assets/aws/AmazonSimpleStorageService.svg" width="44" alt=""><br><b>S3</b><br><sub>Deployment artifacts</sub></td>
  </tr>
</table>

<p align="center">
  <a href="docs/diagrams/architecture.mmd"><img src="docs/diagrams/architecture.svg" width="100%" alt="Amplify hosts Sorted. Cognito signs users in. API Gateway routes requests to Lambda, which consults Verified Permissions and starts Step Functions. Lambda uses Lean, KMS and DynamoDB."></a>
</p>

### <img src="web/public/assets/aws/AWSStepFunctions.svg" width="24" align="top" alt=""> Inside the draw

[The API](backend/src/api.mjs) checks the organiser’s permission before starting an Express workflow. The [four tasks](backend/src/steps.mjs) check the rules, sample a draw, verify it in Lean and seal the cards. A shortage of recipients takes the **Impossible** branch after Lean checks the certificate.

<p align="center">
  <a href="docs/diagrams/workflow.mmd"><img src="docs/diagrams/workflow.svg" width="100%" alt="CheckFeasible leads to Sample, LeanVerify and Seal for feasible groups. Otherwise the workflow reports Impossible."></a>
</p>

<p align="center"><a href="https://main.d2iy5bthrwuq4c.amplifyapp.com/#/tech/pipeline"><img src="docs/img/app-verify.jpg" width="620" alt="The AWS Draw journey shows the path from Step Functions through Lambda and KMS to the Lean checker"></a></p>

[Draw journey](web/src/DrawJourney.jsx) shows the permission check and each task as it runs. The [backend trace](backend/src/draw-trace.mjs) records operation names, counts and timings, leaving out arguments and results. **Replay steps** uses those timings. **Run a fresh draw** replaces the cards.

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/aws/AWSAmplify.svg" width="30" align="top" alt=""> A look around

<table>
  <tr>
    <td width="50%"><img src="docs/img/landing-problem.jpg" alt="Pull eight chits and see the elf explain a self-gift"><br><sub><b>The problem, made interactive.</b> Pull chits from a hat a hundred times and watch about 63% of them fail (1 − 1/e).</sub></td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: light)" srcset="docs/img/landing-proof-light.jpg">
        <img src="docs/img/landing-proof.jpg" alt="The proof section: Lean source highlighted with Shiki next to a table of theorems and what each guarantees">
      </picture><br><sub><b>The proof.</b> The real Lean source, highlighted with the official grammar, next to what each theorem guarantees.</sub>
    </td>
  </tr>
  <tr>
    <td><img src="docs/img/landing-private.jpg" alt="Cedar policies next to an example HTTP 403 response"><br><sub><b>No peeking.</b> The Cedar policies and the 403 they produce.</sub></td>
    <td><img src="docs/img/tech.jpg" alt="The Technical breakdown page with a sticky table of contents"><br><sub><b>Technical breakdown.</b> One page covering sampling, proofs, sealing, data model and judge mode, each linked to its file.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/img/app-new.jpg" alt="The rules map, Santa’s workshop and the live Lean proposition"><br><sub><b>Fill the bowl.</b> Set the rules on a map and watch the Lean proposition change as you edit.</sub></td>
    <td><img src="docs/img/landing-aws.jpg" alt="The AWS section: ten service cards with official architecture icons"><br><sub><b>Lean all the way down.</b> The ten AWS services, each with its role.</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/pixel/list.svg" height="30" align="top" alt=""> What's in the repo

- **[Proofs](proofs)** · [Draw](proofs/SantaProofs/Draw.lean), [dropout repair](proofs/SantaProofs/Dropout.lean) and the [native checker](proofs/Main.lean).
- **[AWS backend](backend)** · [SAM stack](backend/template.yaml), [API](backend/src/api.mjs), [judge accounts](backend/src/demo.mjs), [workflow](backend/src/steps.mjs), [matching](backend/src/engine.mjs) and [Lean bridge](backend/src/lean.mjs).
- **[Access control](backend/policies)** · [Cedar rules](backend/policies/santa.cedar), [schema](backend/policies/schema.cedarschema.json) and [proof output](backend/policies/proof-output.txt).
- **[Web app](web/src)** · [Setup](web/src/NewGroup.jsx), [rule map](web/src/RuleMap.jsx), [exchange](web/src/Exchange.jsx), [interactive examples](web/src/Widgets.jsx) and [technical breakdown](web/src/Tech.jsx).
- **[Docs](docs)** · [Video script](docs/VIDEO.md), [screenshots and animations](docs/img) and [editable Mermaid diagrams](docs/diagrams).

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/pixel/aws/browser.svg" width="30" align="top" alt=""> Run it yourself

From the repository root, use Node.js 22.15+ and npm. The tests below use local examples and simulated AWS calls.

```bash
npm ci --prefix web
node --test web/test/*.test.mjs \
  backend/test/demo-config.test.mjs backend/test/draw-trace.test.mjs
npm run dev --prefix web
```

The checked-in [public config](web/public/config.json) points to the hosted backend. Creating a group from the local site uses that deployment unless you change the config.

### <img src="web/public/assets/tech/lean.svg" height="25" align="top" alt=""> Check the proofs locally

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

The [Mermaid sources](docs/diagrams) include the service marks in their labels. After editing a diagram, run `node web/build/readme-diagrams.mjs` from the root to refresh its self-contained SVG for GitHub.

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/tech/lean.svg" height="25" align="top" alt=""> <img src="docs/img/cedar.svg" height="28" align="top" alt=""> Prior art

[Built on top of decades of research](https://main.d2iy5bthrwuq4c.amplifyapp.com/#/tech/reading) pairs each paper’s equations with the AWS implementation and source. The site credits the researchers and their institutions.

- Liberti and Raimondi, [*The Secret Santa Problem*](https://www.lix.polytechnique.fr/~liberti/sesan.pdf) (AAIM 2008). Each player has one outgoing and one incoming gift.
- Mauw, Radomirović and Ryan, [*Security Protocols for Secret Santa*](https://orbilu.uni.lu/handle/10993/25936) (LNCS 7061), and Chystiakov and Riabov, [*ZK Secret Santa*](https://arxiv.org/abs/2501.06515) (2025). Sorted uses KMS and access control for privacy. It implements no zero-knowledge protocol.
- Shah, [*A Lean Formalization of Cedar*](https://bhaktishh.github.io/papers/popl-24-src-abs.pdf), and Cutler et al., [*Cedar*](https://arxiv.org/abs/2403.04651) (2024). An applicable forbid overrides a permit.
- Disselkoen et al., [*How We Built Cedar*](https://arxiv.org/abs/2407.01688) (2024). Our [differential test](backend/test/diff.test.mjs) compares JavaScript and Lean on the same random cases.
- Hall’s marriage theorem appears in Mathlib as `Finset.all_card_le_biUnion_card_iff_exists_injective`. Sorted proves the shortage test directly.

<p align="center">
  <a href="https://www.lix.polytechnique.fr/~liberti/sesan.pdf#page=4"><img src="web/public/assets/tech/papers/cycles.png" width="45%" alt="Figure 1 from The Secret Santa Problem shows directed gift cycles"></a>
  &nbsp;
  <a href="https://arxiv.org/pdf/2407.01688#page=4"><img src="web/public/assets/tech/papers/testing.png" width="45%" alt="Figure 2 from How We Built Cedar compares production and Lean results"></a>
</p>

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/pixel/list.svg" height="30" align="top" alt=""> Credits and licences

| Project | Licence | Used for |
|---|---|---|
| [Devicon](https://github.com/devicons/devicon) | [MIT](web/public/assets/tech/devicon-LICENSE.txt) | Node.js, JavaScript, React and Vite marks |
| [Lean 4](https://lean-lang.org) | Apache-2.0 | The proofs and the `santa-check` binary |
| [Cedar, cedar-spec and Cedar Analysis](https://github.com/cedar-policy) · [cvc5](https://cvc5.github.io) | Apache-2.0 · BSD-3 | Authorisation policies and their proof |
| [Salt design system](https://www.saltdesignsystem.com) by J.P. Morgan | Apache-2.0 | UI components, light and dark themes, layout and icons |
| [Fluent Emoji 3D](https://github.com/microsoft/fluentui-emoji) by Microsoft | MIT | Illustrations on the site |
| [aws-icons](https://github.com/MKAbuMattar/aws-icons) | MIT | The official AWS architecture service icons, on the site and in this README |
| [Shiki](https://shiki.style) with the official Lean 4 grammar and [Cedar grammar](https://github.com/cedar-policy/vscode-cedar) | MIT · Apache-2.0 | Code highlighting |
| [Beautiful Mermaid](https://github.com/lukilabs/beautiful-mermaid) | MIT | Renders the AWS diagrams in the README and research sections |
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

<p align="center"><img src="docs/img/divider.svg" width="100%" alt=""></p>

## <img src="web/public/assets/pixel/sorted-gift.svg" height="30" align="top" alt=""> Team

<p align="center"><img src="docs/img/pixel/village.gif" width="100%" alt="Snow falls over the village from the exchange page"></p>

| Photo | Name | LinkedIn | Website |
|:---:|---|---|---|
| [<img src="docs/img/team/achyuth.jpg" width="84" alt="Achyuth Jayadevan">](https://github.com/Achxy) | **Achyuth Jayadevan** | [<img alt="LinkedIn: achyuthjayadevan" src="https://img.shields.io/badge/LinkedIn-achyuthjayadevan-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white">](https://www.linkedin.com/in/achyuthjayadevan/) | [<img alt="achyuth.dev" src="https://img.shields.io/badge/achyuth.dev-visit-b3261e?style=for-the-badge&logo=googlechrome&logoColor=white">](https://achyuth.dev/) |
| [<img src="docs/img/team/aryan.webp" width="84" alt="Aryan Kudva">](https://www.aryankudva.com/) | **Aryan Kudva** | [<img alt="LinkedIn: aryan-kudva" src="https://img.shields.io/badge/LinkedIn-aryan--kudva-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white">](https://www.linkedin.com/in/aryan-kudva) | [<img alt="aryankudva.com" src="https://img.shields.io/badge/aryankudva.com-visit-1f4d3a?style=for-the-badge&logo=googlechrome&logoColor=white">](https://www.aryankudva.com/) |

<p align="center"><sub><a href="LICENSE">MIT licence</a></sub></p>
