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
export function signOut() { localStorage.removeItem("santa.session"); }
async function token() {
  let s = session();
  if (!s) throw new Error("signed out");
  if (Date.now() > s.exp - 60000) {
    const c = await config();
    const r = await cognito("InitiateAuth", { ClientId: c.userPoolClientId, AuthFlow: "REFRESH_TOKEN_AUTH", AuthParameters: { REFRESH_TOKEN: s.refresh } });
    s = { ...s, idToken: r.AuthenticationResult.IdToken, exp: Date.now() + r.AuthenticationResult.ExpiresIn * 1000 };
    localStorage.setItem("santa.session", JSON.stringify(s));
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
