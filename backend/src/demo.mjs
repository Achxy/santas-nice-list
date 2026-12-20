// "Enter as a judge": a private sandbox per visitor, no sign-up.
// Creates real Cognito users for the judge and four friends, a group with a family rule and
// wishlists, and returns sessions for every persona so the UI can switch viewpoints.
import { randomBytes, randomUUID } from "node:crypto";
import { CognitoIdentityProviderClient, AdminCreateUserCommand, AdminSetUserPasswordCommand, AdminInitiateAuthCommand } from "@aws-sdk/client-cognito-identity-provider";
import { getGroup, update, json } from "./common.mjs";

const cip = new CognitoIdentityProviderClient({});
const POOL = process.env.USER_POOL_ID, CLIENT = process.env.USER_POOL_CLIENT_ID;
const CAST = [
  { name: "You (judge)", city: "Bengaluru", wish: ["Filter coffee beans", "A good paperback", "Woolly socks"] },
  { name: "Meera", city: "Delhi", wish: ["Hand-block printed scarf", "Darjeeling first flush"] },
  { name: "Kabir", city: "Pune", wish: ["Mechanical keyboard keycaps", "Board game: Ticket to Ride"] },
  { name: "Diya", city: "Kochi", wish: ["Plum cake from a Kochi bakery", "Film camera roll"] },
  { name: "Rohan", city: "Hyderabad", wish: ["Hyderabadi biryani masala kit", "Running headband"] },
];

async function persona(email, password) {
  await cip.send(new AdminCreateUserCommand({ UserPoolId: POOL, Username: email, MessageAction: "SUPPRESS",
    UserAttributes: [{ Name: "email", Value: email }, { Name: "email_verified", Value: "true" }] }));
  await cip.send(new AdminSetUserPasswordCommand({ UserPoolId: POOL, Username: email, Password: password, Permanent: true }));
  const r = await cip.send(new AdminInitiateAuthCommand({ UserPoolId: POOL, ClientId: CLIENT, AuthFlow: "ADMIN_USER_PASSWORD_AUTH",
    AuthParameters: { USERNAME: email, PASSWORD: password } }));
  return { idToken: r.AuthenticationResult.IdToken, refresh: r.AuthenticationResult.RefreshToken, exp: Date.now() + r.AuthenticationResult.ExpiresIn * 1000 };
}

export async function demo(createGroup) {
  const tag = randomUUID().slice(0, 8);
  const people = CAST.map((c, i) => ({ ...c, email: `judge-${tag}-${i}@demo.sorted.invalid`, password: randomBytes(18).toString("base64url") + "a1" }));
  const sessions = await Promise.all(people.map((p) => persona(p.email, p.password)));
  const [judge, ...friends] = people;
  // Meera and Kabir are a couple: they must not draw each other.
  const gid = await createGroup(judge.email, { name: "Class of '22 Secret Santa", budget: 800, exchangeDate: "2026-12-25",
    organizerName: judge.name, members: friends.map((f) => ({ name: f.name, email: f.email })), exclusions: [[1, 2], [2, 1]] });
  const g = await getGroup(gid);
  for (const m of g.members) {
    const p = people.find((x) => x.email === m.email);
    if (p && p !== judge) await update({ Key: { pk: `GROUP#${gid}`, sk: m.sk }, UpdateExpression: "SET wishlist = :w", ExpressionAttributeValues: { ":w": p.wish } });
  }
  return json(201, { groupId: gid, personas: people.map((p, i) => ({ name: p.name, city: p.city, email: p.email, ...sessions[i] })) });
}
