// Tiny Cognito + API client (no SDK): Cognito's public JSON API, then our HTTP API with the ID token.
let cfg = null;
export async function config() {
  if (!cfg) cfg = await (await fetch("/config.json", { cache: "no-store" })).json();
  return cfg;
}
async function cognito(target, body) {
  const c = await config();
  const r = await fetch(`https://cognito-idp.${c.region}.amazonaws.com/`, {
    method: "POST",
    headers: { "content-type": "application/x-amz-json-1.1", "x-amz-target": `AWSCognitoIdentityProviderService.${target}` },
    body: JSON.stringify(body),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.message || j.__type || "Cognito error");
  return j;
}
export async function signUp(email, password, name) {
  const c = await config();
  await cognito("SignUp", { ClientId: c.userPoolClientId, Username: email, Password: password,
    UserAttributes: [{ Name: "email", Value: email }, { Name: "name", Value: name || email.split("@")[0] }] });
  return signIn(email, password);
}
export async function signIn(email, password) {
  const c = await config();
  const r = await cognito("InitiateAuth", { ClientId: c.userPoolClientId, AuthFlow: "USER_PASSWORD_AUTH", AuthParameters: { USERNAME: email, PASSWORD: password } });
  const s = { idToken: r.AuthenticationResult.IdToken, refresh: r.AuthenticationResult.RefreshToken, email: email.toLowerCase(), exp: Date.now() + r.AuthenticationResult.ExpiresIn * 1000 };
  localStorage.setItem("santa.session", JSON.stringify(s));
  return s;
}
export function session() {
  try { return JSON.parse(localStorage.getItem("santa.session")); } catch { return null; }
}
export function signOut() { localStorage.removeItem("santa.session"); localStorage.removeItem("santa.demo"); }
async function token() {
  let s = session();
  if (!s) throw new Error("signed out");
  if (Date.now() > s.exp - 60000) {
    const c = await config();
    const r = await cognito("InitiateAuth", { ClientId: c.userPoolClientId, AuthFlow: "REFRESH_TOKEN_AUTH", AuthParameters: { REFRESH_TOKEN: s.refresh } });
    s = { ...s, idToken: r.AuthenticationResult.IdToken, exp: Date.now() + r.AuthenticationResult.ExpiresIn * 1000 };
    localStorage.setItem("santa.session", JSON.stringify(s));
    const d = demo(), i = Number(localStorage.getItem("santa.persona"));
    if (d && d.personas[i]?.email === s.email) { d.personas[i] = { ...d.personas[i], idToken: s.idToken, exp: s.exp }; localStorage.setItem("santa.demo", JSON.stringify(d)); }
  }
  return s.idToken;
}
export async function api(method, path, body) {
  const c = await config();
  const r = await fetch(c.apiUrl + path, { method, headers: { authorization: await token(), "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  return { status: r.status, ok: r.ok, data: j };
}

// Judge login: POST /demo (no auth) seeds a ready-made group with five real Cognito users.
// We keep every persona's session so the judge can switch seats and see each person's sealed view.
export async function demoLogin() {
  const c = await config();
  const r = await fetch(c.apiUrl + "/demo", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Could not start the judge demo");
  const personas = j.personas.map((p) => ({ name: p.name, city: p.city, email: p.email, idToken: p.idToken, refresh: p.refresh, exp: p.exp }));
  localStorage.setItem("santa.demo", JSON.stringify({ groupId: j.groupId, personas }));
  usePersona(0);
  return j.groupId;
}
export function demo() {
  try { return JSON.parse(localStorage.getItem("santa.demo")); } catch { return null; }
}
export function usePersona(i) {
  const d = demo();
  if (!d) return;
  const p = d.personas[i];
  localStorage.setItem("santa.session", JSON.stringify({ idToken: p.idToken, refresh: p.refresh, email: p.email, exp: p.exp, name: p.name }));
  localStorage.setItem("santa.persona", String(i));
}
