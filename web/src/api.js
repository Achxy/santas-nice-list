// Public Cognito app client. Only ID tokens go to the application API.
let cfg = null;
export async function config() {
  if (!cfg) {
    const response = await fetch("/config.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Could not load sign-in settings. Try again.");
    cfg = await response.json();
  }
  return cfg;
}

const errors = {
  UsernameExistsException: "That email already has an account. Sign in to continue.",
  NotAuthorizedException: "Check your email and password and try again.",
  UserNotFoundException: "Check your email and password and try again.",
  InvalidPasswordException: "Choose a password of at least eight characters with no spaces.",
  InvalidParameterException: "Check the details you entered and try again.",
  CodeMismatchException: "That code didn’t match. Try the latest code in your inbox.",
  ExpiredCodeException: "That code has expired. Request a new code below.",
  CodeDeliveryFailureException: "We couldn’t send the email. Check the address and try again.",
  LimitExceededException: "Too many attempts. Wait a few minutes before trying again.",
  TooManyRequestsException: "Please wait a moment and try again.",
};

async function cognito(target, body, signal) {
  const c = await config();
  const r = await fetch(`https://cognito-idp.${c.region}.amazonaws.com/`, {
    method: "POST", signal,
    headers: { "content-type": "application/x-amz-json-1.1", "x-amz-target": `AWSCognitoIdentityProviderService.${target}` },
    body: JSON.stringify({ ClientId: c.userPoolClientId, ...body }),
  });
  const data = await r.json();
  if (!r.ok) {
    const code = (data.__type || data.code || r.headers?.get("x-amzn-errortype") || "").split("#").pop().split(":")[0];
    throw Object.assign(new Error(errors[code] || "Couldn’t complete the request. Please try again."), { code });
  }
  return data;
}

const isJudge = (email) => /@demo\.sorted\.invalid$/i.test(email);
function address(email) {
  const value = email.trim().toLowerCase();
  if (!value || isJudge(value)) throw new Error("Use your own email address.");
  return value;
}

export async function signUp(email, password, name, signal) {
  const username = address(email);
  const result = await cognito("SignUp", {
    Username: username, Password: password,
    UserAttributes: [{ Name: "email", Value: username }, { Name: "name", Value: name.trim() }],
  }, signal);
  if (!result.UserConfirmed) return { needsConfirmation: true };
  return signIn(username, password, signal);
}

export function confirmSignUp(email, code, signal) {
  return cognito("ConfirmSignUp", { Username: address(email), ConfirmationCode: code.trim() }, signal);
}

export function resendConfirmationCode(email, signal) {
  return cognito("ResendConfirmationCode", { Username: address(email) }, signal);
}

function credentials({ AuthenticationResult: auth }, previous) {
  if (!auth?.IdToken || !auth.ExpiresIn || !(auth.RefreshToken || previous?.refresh)) {
    throw new Error("Sign-in didn’t complete. Please sign in again.");
  }
  return {
    idToken: auth.IdToken, refresh: auth.RefreshToken || previous.refresh,
    exp: Date.now() + auth.ExpiresIn * 1000,
  };
}

export async function signIn(email, password, signal) {
  const username = address(email);
  const result = await cognito("InitiateAuth", {
    AuthFlow: "USER_PASSWORD_AUTH", AuthParameters: { USERNAME: username, PASSWORD: password },
  }, signal);
  const s = { email: username, ...credentials(result) };
  signal?.throwIfAborted();
  localStorage.setItem("santa.session", JSON.stringify(s));
  return s;
}

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
export function demo() {
  const d = read("santa.demo");
  return d?.groupId && Array.isArray(d.personas) ? d : null;
}

// Older clients mirrored the current judge seat into the main account slot.
// Keep its latest refresh, but never use a judge credential for personal groups.
export function realSession() {
  const s = read("santa.session");
  if (!s?.email) return null;
  if (!isJudge(s.email)) return s;
  const d = demo();
  const i = d?.personas.findIndex((p) => p.email === s.email) ?? -1;
  if (i >= 0) {
    if (s.exp > d.personas[i].exp) {
      d.personas[i] = { ...d.personas[i], ...s };
      localStorage.setItem("santa.demo", JSON.stringify(d));
    }
    localStorage.setItem("santa.persona", String(i));
  }
  localStorage.removeItem("santa.session");
  return null;
}
export function judgeSession() {
  realSession(); // migrate a legacy seat before reading the selected index
  const d = demo();
  return d?.personas[Number(localStorage.getItem("santa.persona"))] ?? null;
}
function judgeRoute() {
  const d = demo();
  return d && globalThis.location?.hash === "#/app/g/" + d.groupId;
}
export function session() {
  return judgeRoute() ? judgeSession() : realSession();
}
function clearJudge() {
  localStorage.removeItem("santa.demo");
  localStorage.removeItem("santa.persona");
}
export function signOut() {
  if (judgeRoute()) {
    realSession();
    clearJudge();
  } else {
    localStorage.removeItem("santa.session");
  }
}

export function usePersona(i) {
  realSession();
  if (!Number.isInteger(i) || !demo()?.personas[i]) return null;
  localStorage.setItem("santa.persona", String(i));
  return judgeSession();
}

// Capture the current identity before awaiting network I/O. A delayed refresh
// must never sign someone back in or replace a different seat or account.
async function token(groupId, signal) {
  const current = () => groupId
    ? (demo()?.groupId === groupId ? judgeSession() : null)
    : realSession();
  const s = current();
  if (!s) return null;
  if (Date.now() < s.exp - 60000) return s.idToken;
  let next;
  try {
    const result = await cognito("InitiateAuth", {
      AuthFlow: "REFRESH_TOKEN_AUTH", AuthParameters: { REFRESH_TOKEN: s.refresh },
    }, signal);
    next = { ...s, ...credentials(result, s) };
  } catch (error) {
    if (!["NotAuthorizedException", "UserNotFoundException"].includes(error.code)) throw error;
    if (current()?.idToken === s.idToken) {
      if (groupId) clearJudge();
      else localStorage.removeItem("santa.session");
      globalThis.dispatchEvent?.(new Event("santa:session"));
    }
    return null;
  }
  signal?.throwIfAborted();
  if (current()?.refresh !== s.refresh) return null;
  if (groupId) {
    const d = demo();
    d.personas[Number(localStorage.getItem("santa.persona"))] = next;
    localStorage.setItem("santa.demo", JSON.stringify(d));
  } else {
    localStorage.setItem("santa.session", JSON.stringify(next));
  }
  return next.idToken;
}

export async function api(method, path, body, { signal } = {}) {
  signal?.throwIfAborted();
  const id = demo()?.groupId;
  const route = new URL(path, location.href).pathname;
  const judge = id && (route === "/groups/" + id || route.startsWith("/groups/" + id + "/"));
  const authorization = await token(judge ? id : null, signal);
  if (!authorization) return { status: 401, ok: false, data: { error: "Please sign in again." } };
  const c = await config();
  const r = await fetch(c.apiUrl + path, {
    method, signal, headers: { authorization, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  return { status: r.status, ok: r.ok, data: j };
}

// Only the server creates judge users. Their credentials stay in santa.demo.
export async function demoLogin(setup) {
  const c = await config();
  const r = await fetch(c.apiUrl + "/demo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(setup) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Could not create the judge group.");
  const personas = j.personas.map(({ name, city, email, idToken, refresh, exp }) => ({ name, city, email, idToken, refresh, exp }));
  realSession();
  localStorage.setItem("santa.demo", JSON.stringify({ groupId: j.groupId, personas }));
  usePersona(0);
  return j.groupId;
}
