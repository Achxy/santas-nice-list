// "Enter as a judge": a private sandbox per visitor, no sign-up.
// Each chosen seat gets its own server-generated Cognito identity and session.
import { randomBytes, randomUUID } from "node:crypto";
import { CognitoIdentityProviderClient, AdminCreateUserCommand, AdminSetUserPasswordCommand, AdminInitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";
import { json } from "./common.mjs";
import { demoConfig } from "./demo-config.mjs";

const cip = new CognitoIdentityProviderClient({});
const POOL = process.env.USER_POOL_ID, CLIENT = process.env.USER_POOL_CLIENT_ID;

async function persona(email, password) {
  await cip.send(new AdminCreateUserCommand({ UserPoolId: POOL, Username: email, MessageAction: "SUPPRESS",
    UserAttributes: [{ Name: "email", Value: email }, { Name: "email_verified", Value: "true" }] }));
  await cip.send(new AdminSetUserPasswordCommand({ UserPoolId: POOL, Username: email, Password: password, Permanent: true }));
  const r = await cip.send(new AdminInitiateAuthCommand({ UserPoolId: POOL, ClientId: CLIENT, AuthFlow: "ADMIN_USER_PASSWORD_AUTH",
    AuthParameters: { USERNAME: email, PASSWORD: password } }));
  return { idToken: r.AuthenticationResult.IdToken, refresh: r.AuthenticationResult.RefreshToken, exp: Date.now() + r.AuthenticationResult.ExpiresIn * 1000 };
}

export async function demo(createGroup, event) {
  let config;
  try {
    config = demoConfig(event);
  } catch (error) {
    return json(400, { error: error instanceof SyntaxError ? "Invalid judge setup JSON." : error.message });
  }

  const { participants, name, budget, exchangeDate, exclusions } = config;
  const tag = randomUUID().slice(0, 8);
  const people = participants.map((p, i) => ({ name: p.name, city: p.city, email: `judge-${tag}-${i}@demo.sorted.invalid` }));
  const sessions = await Promise.all(people.map((p) => persona(p.email, randomBytes(18).toString("base64url") + "a1")));
  const [judge, ...friends] = people;
  const gid = await createGroup(judge.email, {
    name, budget, exchangeDate, organizerName: judge.name, members: friends, exclusions,
  }, participants.map((p) => p.wish));
  return json(201, { groupId: gid, personas: people.map((p, i) => ({ ...p, ...sessions[i] })) });
}
