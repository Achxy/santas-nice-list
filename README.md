<p align="center"><img src="web/public/assets/emoji/wrapped_gift_3d.png" width="96" alt=""></p>

<h1 align="center">Sorted: Secret Santa, proven.</h1>

<p align="center">A Secret Santa for friends who moved to different cities.<br>
Every draw is checked by a <b>Lean 4 proof</b>, and nobody, <b>not even the organiser</b>, can see who drew whom.<br>
Built on AWS for <a href="https://www.wemakedevs.org/aws/winter">AWS Winter Hacks 2026</a> (WeMakeDevs × AWS Builder Center), idea brief "Secret Santa, Sorted".</p>

<p align="center"><b>Live:</b> <a href="https://main.d2iy5bthrwuq4c.amplifyapp.com">main.d2iy5bthrwuq4c.amplifyapp.com</a> (AWS Amplify, ap-south-1)</p>

<p align="center"><b>Judges:</b> press <b>Enter as a judge</b> on the home page. No sign-up: the backend (<code>POST /demo</code>) creates five real Cognito accounts and a ready-made group with a family rule, and you can switch between the five seats to see that each person only ever sees their own sealed card.</p>

---

## The problem

In Indian colleges the game is chits in a bowl, a week of secret gifts and a reveal at the Christmas party ([Deccan Herald, 2012](https://www.deccanherald.com/india/karnataka/bengaluru/a-little-mystery-lot-fun-2379906)). Five years later the same class is spread across Bengaluru, Delhi, Pune and Kochi. There's no bowl, so somebody "just does the draw", and that somebody knows everything.

Big platforms find this hard too: RedditGifts once matched more than 250,000 people and was shut down in 2021, and Imgur dropped its Secret Santa in 2024, citing privacy concerns ([NPR, 2024](https://www.npr.org/2024/12/23/nx-s1-5235596/reddit-secret-santa-gift-exchange-christmas)).

The hackathon brief names the hard part: *a valid draw when some pairs are off-limits, then handling a late dropout without revealing the assignments.* We treat each of those as a theorem.

| What goes wrong | How often | What Sorted does | Guarantee |
|---|---|---|---|
| Someone draws their own name | 63% of honest hat draws (1 − 1/e) | Uniform rejection sampling with a CSPRNG, about 2.7 tries | Lean checker `Santa.check_iff` |
| Family rules make it impossible | Can happen with only 3 people | Names the stuck group ("Asha and Bilal can only give to Chitra") | Lean `Santa.checkHall_sound` (Hall's theorem, easy half) |
| Someone drops out after the draw | Every year | Whoever drew them inherits their giftee; one card changes | Lean `Santa.Dropout.splice_valid` |
| The organiser peeks | Always possible with paper or a spreadsheet | KMS-sealed per giver; every read authorised by Cedar | Cedar Analysis: policy ≡ "only the giver reads" |

## Proven fair: Lean 4

`proofs/` is a plain Lean 4 project with no Mathlib, so it builds in seconds with `lake build`.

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

**Design: certificate checking.** The search (shuffle, matching, Hall violator via König's theorem, pocket re-draws) is ordinary JavaScript in `backend/src/engine.mjs`. It doesn't need to be trusted. Every result goes through `santa-check`, the native binary compiled from `proofs/Main.lean`, and is only stored if Lean accepts it. The only unverified code on that path is a 40-line token parser.

**Differential testing**, in the spirit of how AWS tests Cedar's Rust against its Lean model ([AWS, 2024](https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development)):

```
$ node backend/test/diff.test.mjs 3000
{"instances":3000,"checkerAgreement":3000,"drawsVerified":2651,
 "impossibilityCertificatesVerified":349,"splices":1765,"pocketRedraws":612}
```

## Proven private: Cedar and AWS

- Each assignment is encrypted with **AWS KMS**, with the giver's email as the **encryption context**. The draw is sealed even while it moves between Step Functions states.
- Every read is decided by **Amazon Verified Permissions**, which evaluates the Cedar policies in [`backend/policies/santa.cedar`](backend/policies/santa.cedar):

```cedar
permit (principal, action == Santa::Action::"ReadAssignment", resource)
when   { resource.giver == principal };
forbid (principal, action == Santa::Action::"ReadAssignment", resource)
unless { resource.giver == principal };   // organiser included
```

- We **prove** the policy set is exactly "only the giver may read" with **Cedar Analysis** (`cedar-lean-cli`), whose symbolic compiler is written in Lean and proven sound and complete ([AWS, 2025](https://aws.amazon.com/blogs/opensource/introducing-cedar-analysis-open-source-tools-for-verifying-authorization-policies)). Full output is in [`backend/policies/proof-output.txt`](backend/policies/proof-output.txt):

```
| User | ReadAssignment | Assignment | pset1 is equivalent to pset2 |
```

  A tempting "organiser can see the draw" policy is caught with a counterexample ([`buggy-organiser-peeks.cedar`](backend/policies/buggy-organiser-peeks.cedar)).
- When the draw happens, a **SHA-256 commitment** of (pairs ‖ salt) is published. The salt is KMS-sealed, so the organiser can't quietly re-roll for a better pairing.

**Lean all the way down:** AWS proves Cedar in Lean, we prove our draw in Lean, and Cedar's analyser, also proven in Lean, proves our access policy.

## Architecture

| AWS service | Role |
|---|---|
| **AWS Amplify Hosting** | Serves the React site |
| **Amazon Cognito** | Sign-up and sign-in; the API trusts its JWT |
| **Amazon API Gateway** (HTTP API) | JWT-authorised routes |
| **AWS Lambda** (Node 22) | API handler, draw steps, and the Lean binary running inside Lambda |
| **AWS Step Functions** (Express) | `CheckFeasible → Sample → LeanVerify → Seal` |
| **Amazon Verified Permissions** | Cedar authorisation for every read and organiser action |
| **AWS KMS** | Per-giver sealing, in-flight sealing, commitment salt |
| **Amazon DynamoDB** | Groups, members, wishlists, sealed assignments |
| **AWS CloudFormation / SAM** | `backend/template.yaml` deploys everything |

```
Browser ─▶ Cognito (JWT) ─▶ API Gateway ─▶ Lambda ─┬─▶ Verified Permissions (Cedar)
                                                   ├─▶ Step Functions ─▶ Lambda ─▶ Lean santa-check
                                                   ├─▶ KMS (seal / unseal per giver)
                                                   └─▶ DynamoDB
```

## Run it

```bash
# proofs + verified checker
cd proofs && lake build && echo "draw 4 1 0 3 2 0" | .lake/build/bin/santa-check
cp .lake/build/bin/santa-check ../backend/bin/

# backend (AWS SAM)
cd ../backend && sam build && sam deploy --guided

# web
cd ../web && npm i && npm run build   # put ApiUrl, Region, UserPoolClientId in dist/config.json
```

## Honest limits

- **Trust model.** Whoever controls the AWS account can change policies or use the KMS key. The guarantee is that the *organiser role inside the app* can't read the draw, and that the policy is proven to say so. Fully trustless Secret Santa needs cryptographic protocols ([Mauw, Radomirović & Ryan](https://link.springer.com/chapter/10.1007/978-3-662-45921-8_26); [ZK Secret Santa, 2025](https://arxiv.org/pdf/2501.06515)).
- **The splice leaks a little.** The person who inherits learns who the dropout was buying for. Pocket re-draws avoid that at the cost of more changed cards.
- **Uniformity isn't proven in Lean.** Rejection sampling is uniform over valid draws by construction. Heavily constrained groups fall back to a randomised matching, which is valid but not uniform. Exact uniform sampling of constrained draws is #P-hard in general, because it means counting perfect matchings ([Valiant, 1979](https://sites.math.washington.edu/~billey/colombia/references/valiant.permanent.1979pdf.pdf)).
- Sign-up auto-confirms emails (Cognito pre-sign-up trigger) so the demo works without SES production access.

## Prior art

Liberti & Raimondi, *The Secret Santa Problem* (AAIM 2008) · Mauw, Radomirović & Ryan, *Security Protocols for Secret Santa* (LNCS 7061) · Chystiakov & Riabov, *ZK Secret Santa* (2025) · Hall's marriage theorem, formalised in Mathlib as `Finset.all_card_le_biUnion_card_iff_exists_injective`.

## Credits and licences

- [Lean 4](https://lean-lang.org) (Apache-2.0) · [Cedar and cedar-spec / Cedar Analysis](https://github.com/cedar-policy) (Apache-2.0) · [cvc5](https://cvc5.github.io) (BSD-3)
- [Fluent Emoji 3D](https://github.com/microsoft/fluentui-emoji) by Microsoft (MIT): every illustration
- [Salt design system](https://www.saltdesignsystem.com) by J.P. Morgan (Apache-2.0): every component, the theme (light and dark), layout and icons
- [Shiki](https://shiki.style) (MIT) with the official Lean 4 grammar and the official [Cedar grammar](https://github.com/cedar-policy/vscode-cedar) (Apache-2.0): code highlighting
- [aws-icons](https://github.com/MKAbuMattar/aws-icons) (MIT): the official AWS architecture service icons
- [Motion](https://motion.dev) (MIT): scroll-in and float animations
- Open Sans and PT Mono (OFL), the open fonts Salt ships with; [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) (OFL) for the wordmark
- [liquid-glass-react](https://github.com/rdev/liquid-glass-react) (MIT): the liquid-glass navigation bar
- The gift-box logo is our own drawing. Its orange ribbon is a nod to AWS; it is not the AWS logo, which AWS's trademark guidelines say must not be altered or combined with other marks
- React, Vite (MIT) · AWS SDK for JavaScript v3 (Apache-2.0)

**AI tools used:** Claude Code (Anthropic) helped with research, the Lean proofs, the backend, the web app and this writeup. All code was reviewed and run by the team.

Team: Achu (build) · Aryan Kudwa (demo video).

Licence: MIT.
