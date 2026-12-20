# Demo video script (2:50, for Aryan)

Rules: upload to YouTube as public or unlisted, keep it under 3:00, and check it plays in a signed-out window. **AWS has to be visible on screen**, so show the console, not just the app.

| Time | On screen | Voice-over (say it plainly) |
|---|---|---|
| 0:00–0:12 | Landing hero (3D gifts react to the cursor), scroll: chits slide in sideways | "Remember drawing chits from a bowl for Secret Santa in college? Now we're in five cities, and someone has to 'just do the draw'. That person sees everything." |
| 0:12–0:30 | Hat widget: click **Pull 100 times**, the meter fills to about 63% | "Even the draw itself is broken. Sixty-three percent of honest hat draws fail because someone pulls their own name. That's 1 minus 1 over e, a theorem." |
| 0:30–0:45 | Family-rules widget: tick all three rules, red "No valid draw" box | "Add couples and siblings and sometimes no draw exists at all. Sorted tells you exactly why, and a Lean proof checks the explanation." |
| 0:45–1:00 | Dropout ring: click Meera, the arrow re-routes; then "Try pairs that swap" | "And when someone drops out on the 23rd, whoever drew them quietly takes over their giftee. One card changes. We proved when that's safe in Lean." |
| 1:00–1:20 | Press **Enter as a judge** (five real Cognito users are created), or sign up and create a group with 5 friends + a couple rule | "Here's the app. Sign-in is Amazon Cognito. I add friends from different cities, set a budget, and say who can't draw whom." |
| 1:20–1:45 | Click **Run the draw**; steps light up; cut to **AWS Step Functions** console graph of the execution | "The draw is a Step Functions workflow: check it's possible, sample with a secure random generator, then a Lean 4 verified checker running inside AWS Lambda approves it. The draw is sealed with AWS KMS the whole way." |
| 1:45–2:05 | Organiser clicks **Try to peek** → red 403 "Denied by Cedar policy"; cut to **Verified Permissions** console showing the policy store | "I'm the organiser, and I still can't see it. Every read goes through Amazon Verified Permissions running Cedar. Only the giver can open their card." |
| 2:05–2:20 | Terminal: `backend/policies/prove.sh`, highlight "pset1 is equivalent to pset2", then the buggy policy's counterexample | "And we don't just hope the policy is right. Cedar Analysis, whose compiler AWS proved correct in Lean, proves our policy means exactly 'only the giver reads', and catches the buggy version instantly." |
| 2:20–2:35 | Judge-mode seat switcher: click **Meera** → **Open my card** → envelope opens, giftee + wishlist | "Each friend opens their own card, with their giftee's wishlist and the budget." |
| 2:35–2:50 | Landing "Lean all the way down" + architecture diagram | "AWS proves Cedar in Lean. We prove our draw in Lean. Cognito, API Gateway, Lambda, Step Functions, Verified Permissions, KMS, DynamoDB and Amplify. Sorted: Secret Santa, proven." |

**Shots to grab in the AWS console:** the Step Functions execution graph (all green), the Verified Permissions policy store with the 4 policies, the DynamoDB table with the `box` column showing ciphertext, the KMS key, the Lambda function list.
