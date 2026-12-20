import { useEffect, useId, useRef, useState } from "react";
import { confirmSignUp, resendConfirmationCode, signIn, signUp } from "./api.js";
import "./account.css";

export default function Account({ onDone, initialName = "", inline = false }) {
  const [mode, setMode] = useState(inline ? "signup" : "signin");
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const action = useRef(null);
  const codeInput = useRef(null);
  const hintId = useId();
  const verify = mode === "verify";
  const creating = mode === "signup";
  const Heading = inline ? "h2" : "h1";
  const title = verify ? "Check your inbox" : creating ? "Create your account" : "Sign in to Sorted";
  const submitLabel = verify ? "Verify email" : creating ? "Create account" : "Sign in";

  useEffect(() => () => action.current?.abort(), []);
  useEffect(() => {
    if (verify && !busy) codeInput.current?.focus();
  }, [verify, busy]);

  function switchMode(next) {
    setMode(next);
    setError("");
    setStatus("");
    setCode("");
    setPassword("");
  }

  async function request(resend = false) {
    if (action.current) return;
    const controller = new AbortController();
    action.current = controller;
    const { signal } = controller;
    let confirmed = false;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      if (resend) {
        await resendConfirmationCode(email, signal);
        setCode("");
        setStatus("New code sent. Use the most recent email.");
        return;
      }
      if (creating) {
        if (!name.trim()) return setError("Enter your name.");
        const result = await signUp(email, password, name, signal);
        if (result.needsConfirmation) setMode("verify");
        else onDone(result);
        return;
      }
      if (verify) {
        await confirmSignUp(email, code, signal);
        confirmed = true;
        // Email verification succeeded even if automatic sign-in fails.
        setMode("signin");
        setCode("");
        setPassword("");
        setStatus("Email verified. You can now sign in.");
      }
      onDone(await signIn(email, password, signal));
    } catch (err) {
      if (signal.aborted) return;
      if (err.code === "UserNotConfirmedException") {
        setMode("verify");
        setStatus("Your email still needs verification. Use your last code or request a new one.");
      } else if (verify && !confirmed && !resend && err.code === "NotAuthorizedException") {
        switchMode("signin");
        setError("This email may already be verified. Try signing in.");
      } else {
        setError(err instanceof TypeError ? "Connection interrupted. Check your network and try again." : err.message);
      }
    } finally {
      action.current = null;
      if (!signal.aborted) setBusy(false);
    }
  }

  const form = (
    <form className={`account ${inline ? "account-inline" : "account-paper"}`} aria-label={title}
      onSubmit={(event) => { event.preventDefault(); request(); }}>
      <div className="account-header">
        <img src={`/assets/pixel/${verify ? "letter" : creating ? "gift" : "cocoa"}.svg`} alt="" />
        <Heading>{title}</Heading>
      </div>
      {verify ? (
        <p>Enter the verification code sent to <strong>{email.trim()}</strong>.</p>
      ) : !inline && (
        <p>Joining an exchange? Use the email address your organiser added to the group.</p>
      )}
      <fieldset disabled={busy}>
        {verify ? (
          <label>
            Email verification code
            <input ref={codeInput} required type="text" name="code" autoComplete="one-time-code"
              inputMode="numeric" pattern="[0-9]+" value={code} onChange={(e) => setCode(e.target.value.trim())} />
          </label>
        ) : (
          <>
            {creating && (
              <label>
                Your name
                <input required name="name" autoComplete="name" maxLength={60}
                  value={name} onChange={(e) => setName(e.target.value)} />
              </label>
            )}
            <label>
              Email
              <input required type="email" name="email" autoComplete="username" autoCapitalize="none"
                spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label>
              Password
              <input required type="password" name="password" minLength={8}
                autoComplete={creating ? "new-password" : "current-password"}
                aria-describedby={creating ? hintId : undefined}
                value={password} onChange={(e) => setPassword(e.target.value)} />
              {creating && <small id={hintId}>At least eight characters. We’ll email you a verification code.</small>}
            </label>
          </>
        )}
        {status && <p role="status">{status}</p>}
        {error && <p role="alert">{error}</p>}
        <button className="account-submit" type="submit">{busy ? "One moment…" : submitLabel}</button>
        <div className="account-options">
          {verify ? (
            <>
              <button type="button" onClick={() => request(true)}>Resend code</button>
              <button type="button" onClick={() => switchMode("signin")}>Back to sign in</button>
            </>
          ) : (
            <>
              <span>{creating ? "Already registered?" : "First time here?"}</span>
              <button type="button" onClick={() => switchMode(creating ? "signin" : "signup")}>
                {creating ? "Sign in" : "Create account"}
              </button>
            </>
          )}
        </div>
      </fieldset>
    </form>
  );
  if (inline) return form;
  return <div className="account-page">{form}</div>;
}
