# Demo video script (2:50, for Aryan)

Rules: upload to YouTube as public or unlisted, keep it under 3:00, and check it plays in a signed-out window. **AWS has to be visible on screen**, so show the console, not just the app.

| Time | On screen | Voice-over (say it plainly) |
|---|---|---|
| 0:00–0:12 | Landing hero, hold as the handwritten name chits swap places | "Remember drawing chits from a bowl for Secret Santa in college? Now we're in five cities, and someone has to 'just do the draw'. That person sees everything." |
| 0:12–0:30 | Hat widget: click **Pull 100 times**, the meter fills to about 63% | "Even the draw itself is broken. Sixty-three percent of honest hat draws fail because someone pulls their own name. That's 1 minus 1 over e, a theorem." |
| 0:30–0:45 | Family-rules widget: tick all three rules, red "No valid draw" box | "Add couples and siblings and sometimes no draw exists at all. Sorted tells you exactly why, and a Lean proof checks the explanation." |
| 0:45–1:00 | Dropout ring: click Meera, the arrow re-routes; then "Try pairs that swap" | "And when someone drops out on the 23rd, whoever drew them quietly takes over their giftee. One card changes. We proved when that's safe in Lean." |
| 1:00–1:10 | Press **Test as a Judge**. Enter your name, name the exchange and pick five players. Rename a friend and edit a gift idea. | "I can try this without signing up. I'll play with four friends. Santa suggests names and gifts, and I can change them." |
| 1:10–1:25 | Show the default dashed arrow, choose **Clear all rules**, then tap a recipient to block one direction. Show the live Lean statement and feasibility check, then set the budget and date. Review and create the group. | "This friend can't draw last year's recipient. Here's the rule in Lean. My browser checks that a draw is still possible. When I create the group, each player gets a real Cognito account." |
| 1:25–1:45 | Click **Run the draw**. Show the AWS draw journey, then use **Replay steps** and select **Verify** to show the measured Lean check. | "Step Functions checks for a possible draw, then samples one. A Lean checker in AWS Lambda verifies it. AWS KMS keeps the draw sealed between steps and encrypts each card separately." |
| 1:45–2:05 | As organiser, choose the renamed friend’s card under **Try to peek**. Show the 403, then the **Verified Permissions** policy store. | "I'm the organiser, and I still can't see it. Every read goes through Amazon Verified Permissions running Cedar. Only the giver can open their card." |
| 2:05–2:20 | Terminal: `backend/policies/prove.sh`, highlight "pset1 is equivalent to pset2", then the buggy policy's counterexample | "And we don't just hope the policy is right. Cedar Analysis, whose compiler AWS proved correct in Lean, proves our policy means exactly 'only the giver reads', and catches the buggy version instantly." |
| 2:20–2:35 | Switch to that same friend’s seat and click **Open my card**. Show the recipient, wishlist and budget. | "Same card, different person. Now I'm signed in as the giver, and Cedar lets me open it." |
| 2:35–2:50 | Landing "Lean all the way down" + architecture diagram | "AWS proves Cedar in Lean. We prove our draw in Lean. Cognito, API Gateway, Lambda, Step Functions, Verified Permissions, KMS, DynamoDB and Amplify. Sorted: Secret Santa, proven." |

**Shots to grab in the AWS console:** the Step Functions execution graph (all green), the Verified Permissions policy store with the 4 policies, the DynamoDB table with the `box` column showing ciphertext, the KMS key, the Lambda function list.
