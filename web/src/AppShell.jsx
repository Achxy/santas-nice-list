import { useEffect, useState } from "react";
import { api, session, signIn, signUp, signOut, demo, demoLogin, usePersona } from "./api.js";

const E = (n) => `/assets/emoji/${n}_3d.png`;
const go = (h) => (location.hash = h);

function Top({ s }) {
  return (
    <header className="nav scrolled"><div className="wrap">
      <a className="logo" href="#"><img src={E("wrapped_gift")} alt="" />Sorted<i>.</i></a>
      <nav>{s ? <><a href="#/app">My groups</a><span className="hint">{s.name || s.email}</span><a href="#/app" onClick={() => { signOut(); location.reload(); }}>Sign out</a></> : <a href="#">About</a>}</nav>
    </div></header>
  );
}

export function JudgeButton({ className = "btn red", label = "Enter as a judge" }) {
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const enter = async () => {
    setBusy(true); setErr("");
    try { const gid = await demoLogin(); location.hash = `#/app/g/${gid}`; location.reload(); }
    catch (x) { setErr(x.message); setBusy(false); }
  };
  return <span className="judgewrap"><button className={className} onClick={enter} disabled={busy}>{busy ? "Seating five people…" : label}</button>{err && <span className="err">{err}</span>}</span>;
}

function Personas({ onSwitch }) {
  const d = demo();
  if (!d) return null;
  const cur = Number(localStorage.getItem("santa.persona") || 0);
  return (
    <div className="personas">
      <span className="eyebrow">Judge mode · see the app as</span>
      <div className="chips">{d.personas.map((p, i) => (
        <button key={i} className={`chip ${i === cur ? "on" : ""}`} onClick={() => { usePersona(i); onSwitch(session()); }}>{p.name}<i>{p.city}</i></button>
      ))}</div>
      <span className="hint">Five real Cognito accounts. Each seat only ever sees its own sealed card.</span>
    </div>
  );
}

function Auth({ onDone }) {
  const [mode, setMode] = useState("up");
  const [f, setF] = useState({ email: "", password: "", name: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setErr(""); setBusy(true);
    try { onDone(mode === "up" ? await signUp(f.email.trim(), f.password, f.name) : await signIn(f.email.trim(), f.password)); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <div className="authbox card">
      <img src={E("santa_claus")} width="72" alt="" />
      <h1 style={{ fontSize: 48, margin: "8px 0 16px" }}>{mode === "up" ? "Join the exchange" : "Welcome back"}</h1>
      <div className="tabs"><button className={mode === "up" ? "on" : ""} onClick={() => setMode("up")}>Create account</button><button className={mode === "in" ? "on" : ""} onClick={() => setMode("in")}>Sign in</button></div>
      <form onSubmit={submit}>
        {mode === "up" && <div className="field"><label>Your name</label><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Meera" /></div>}
        <div className="field"><label>Email</label><input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="you@example.com" /></div>
        <div className="field"><label>Password</label><input type="password" required minLength={8} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        {err && <p className="err">{err}</p>}
        <button className="btn red" disabled={busy} style={{ width: "100%", justifyContent: "center" }}>{busy ? "One moment…" : mode === "up" ? "Create account" : "Sign in"}</button>
      </form>
      <p className="hint" style={{ marginTop: 14 }}>Sign-in by Amazon Cognito. Use the same email your organiser added to the group.</p>
      <div className="judgebox"><b>Judging?</b> Skip sign-up. We'll create five real accounts and a ready group for you.<JudgeButton className="btn" label="Enter as a judge →" /></div>
    </div>
  );
}

function Groups() {
  const [g, setG] = useState(null);
  useEffect(() => { api("GET", "/me/groups").then((r) => setG(r.data.groups ?? [])); }, []);
  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h1>Your exchanges</h1><a className="btn red" href="#/app/new">New group →</a>
      </div>
      {!g ? <p className="hint">Loading…</p> : g.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 50 }}>
          <img src={E("christmas_tree")} width="90" alt="" />
          <p>No groups yet. Start one and add your friends' emails.</p><a className="btn" href="#/app/new">Start a group</a>
        </div>
      ) : (
        <div className="list">{g.map((x) => (
          <a key={x.id} className="item" href={`#/app/g/${x.id}`}><div><b>{x.name}</b><div className="hint">Exchange on {x.exchangeDate}</div></div><span className={`pill ${x.role === "organiser" ? "red" : ""}`}>{x.role}</span></a>
        ))}</div>
      )}
    </>
  );
}

function NewGroup({ s }) {
  const [name, setName] = useState("Class of '22 Secret Santa");
  const [budget, setBudget] = useState(800);
  const [date, setDate] = useState("2026-12-25");
  const [plays, setPlays] = useState(true);
  const [me, setMe] = useState("");
  const [people, setPeople] = useState([{ name: "", email: "" }, { name: "", email: "" }, { name: "", email: "" }]);
  const [excl, setExcl] = useState([]);
  const [pick, setPick] = useState({ a: "", b: "", both: true });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const roster = [...(plays ? [{ name: me || s.email.split("@")[0], email: s.email }] : []), ...people.filter((p) => p.email)];
  const addExcl = () => {
    const a = Number(pick.a), b = Number(pick.b);
    if (pick.a === "" || pick.b === "" || a === b) return;
    const add = [[a, b], ...(pick.both ? [[b, a]] : [])].filter(([x, y]) => !excl.some(([p, q]) => p === x && q === y));
    setExcl([...excl, ...add]);
  };
  const create = async () => {
    setErr(""); setBusy(true);
    const r = await api("POST", "/groups", { name, budget, exchangeDate: date, organizerPlays: plays, organizerName: me, members: people.filter((p) => p.email), exclusions: excl });
    setBusy(false);
    if (r.ok) go(`#/app/g/${r.data.id}`); else setErr(r.data.error || "Could not create group");
  };
  return (
    <>
      <h1>New exchange</h1>
      <div className="cols2">
        <div className="card">
          <div className="field"><label>Group name</label><input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="grid2">
            <div className="field"><label>Budget (₹)</label><input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} /></div>
            <div className="field"><label>Exchange date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          </div>
          <label className="row" style={{ margin: "4px 0 16px", fontSize: 15 }}><input type="checkbox" checked={plays} onChange={() => setPlays(!plays)} style={{ width: "auto" }} /> I'm playing too</label>
          {plays && <div className="field"><label>Your name</label><input value={me} onChange={(e) => setMe(e.target.value)} placeholder="Achu" /></div>}
          <div className="field"><label>Friends</label></div>
          <div className="list">{people.map((p, i) => (
            <div key={i} className="grid3">
              <input placeholder="Name" value={p.name} onChange={(e) => setPeople(people.map((q, j) => (j === i ? { ...q, name: e.target.value } : q)))} />
              <input placeholder="email@example.com" type="email" value={p.email} onChange={(e) => setPeople(people.map((q, j) => (j === i ? { ...q, email: e.target.value } : q)))} />
              <button className="btn small ghost" onClick={() => setPeople(people.filter((_, j) => j !== i))}>×</button>
            </div>
          ))}</div>
          <button className="btn small ghost" style={{ marginTop: 12 }} onClick={() => setPeople([...people, { name: "", email: "" }])}>+ Add friend</button>
        </div>
        <div className="card">
          <img src={E("balance_scale")} width="56" alt="" />
          <h4 style={{ marginTop: 8 }}>Family rules</h4>
          <p className="hint">Who must not draw whom? Couples, siblings, last year's pair.</p>
          <div className="grid2">
            <select value={pick.a} onChange={(e) => setPick({ ...pick, a: e.target.value })}><option value="">Who…</option>{roster.map((p, i) => <option key={i} value={i}>{p.name || p.email}</option>)}</select>
            <select value={pick.b} onChange={(e) => setPick({ ...pick, b: e.target.value })}><option value="">…must not draw</option>{roster.map((p, i) => <option key={i} value={i}>{p.name || p.email}</option>)}</select>
          </div>
          <label className="row" style={{ margin: "10px 0", fontSize: 14 }}><input type="checkbox" checked={pick.both} onChange={() => setPick({ ...pick, both: !pick.both })} style={{ width: "auto" }} /> Both ways</label>
          <button className="btn small" onClick={addExcl}>Add rule</button>
          <div className="chips" style={{ marginTop: 14 }}>{excl.map(([a, b], k) => (
            <span key={k} className="chip">{roster[a]?.name || roster[a]?.email} ↛ {roster[b]?.name || roster[b]?.email}<button onClick={() => setExcl(excl.filter((_, j) => j !== k))}>×</button></span>
          ))}</div>
          <hr style={{ border: 0, borderTop: "1px solid var(--line)", margin: "22px 0" }} />
          {err && <p className="err">{err}</p>}
          <button className="btn red" disabled={busy || roster.length < 3} onClick={create} style={{ width: "100%", justifyContent: "center" }}>{busy ? "Creating…" : `Create group of ${roster.length}`}</button>
        </div>
      </div>
    </>
  );
}

const STEPS = [["CheckFeasible", "Hall's condition: is a draw possible at all?"], ["Sample", "Shuffle with a CSPRNG until valid; seal with KMS"], ["LeanVerify", "Lean 4 checker: theorem Santa.check_iff"], ["Seal", "Encrypt each card to its giver; publish fingerprint"]];

function Group({ id, s }) {
  const [g, setG] = useState(null); const [err, setErr] = useState("");
  const [run, setRun] = useState(-1); const [result, setResult] = useState(null);
  const [mine, setMine] = useState(null); const [open, setOpen] = useState(false);
  const [peek, setPeek] = useState(null); const [wish, setWish] = useState("");
  const [drop, setDrop] = useState(null);
  const load = async () => {
    const r = await api("GET", `/groups/${id}`);
    if (!r.ok) return setErr(r.data.error || "Not allowed");
    setG(r.data); setWish((r.data.me?.wishlist ?? []).join("\n"));
  };
  useEffect(() => { load(); }, [id]);
  if (err) return <div className="card"><p className="err">{err}</p></div>;
  if (!g) return <p className="hint">Loading…</p>;
  const doDraw = async () => {
    setResult(null); setRun(0);
    const t = setInterval(() => setRun((k) => Math.min(k + 1, 3)), 450);
    const r = await api("POST", `/groups/${id}/draw`);
    clearInterval(t); setRun(4); setResult(r.data); load();
  };
  const reveal = async () => {
    const r = await api("GET", `/groups/${id}/assignment`);
    setMine(r.data); setTimeout(() => setOpen(true), 50);
  };
  const doPeek = async (idx) => { const r = await api("GET", `/groups/${id}/assignment/${idx}`); setPeek({ status: r.status, ...r.data }); };
  const saveWish = async () => { await api("PUT", `/groups/${id}/wishlist`, { wishlist: wish.split("\n").map((x) => x.trim()).filter(Boolean) }); load(); };
  const doDrop = async (idx) => { const r = await api("POST", `/groups/${id}/dropout`, { member: idx }); setDrop(r.data); load(); };
  const others = g.members.filter((m) => !m.isMe && m.active);
  return (
    <>
      <div className="eyebrow">{g.isOrganizer ? "You organise this group" : "Member"} · ₹{g.budget} budget · {g.exchangeDate}</div>
      <h1>{g.name}</h1>
      <div className="cols2">
        <div style={{ display: "grid", gap: 20 }}>
          {g.me && (
            <div className="card">
              <div className="envelope" style={{ padding: 10 }}>
                <img src={E(open ? "love_letter" : "envelope")} alt="" className={open ? "open" : ""} />
                {mine?.recipient ? (
                  <div><div className="hint">You're buying for</div><div className="giftee">{mine.recipient.name}</div>
                    <div className="hint">Budget ₹{mine.budget} · swap on {mine.exchangeDate}</div>
                    {mine.recipient.wishlist?.length ? <div className="chips" style={{ justifyContent: "center", marginTop: 12 }}>{mine.recipient.wishlist.map((w, i) => <span className="chip" key={i}>{w}</span>)}</div> : <p className="hint">No wishlist yet. Surprise them.</p>}
                    <p className="hint" style={{ marginTop: 10 }}>Verified Permissions said <b>{mine.cedar?.decision}</b> via <span className="mono">{mine.cedar?.policies?.join(", ")}</span></p></div>
                ) : mine?.error ? <p className="err">{mine.error}</p> : (
                  <div><p>{g.status === "drawn" ? "Your card is sealed. Only you can open it." : "Waiting for the organiser to run the draw."}</p>
                    <button className="btn red" disabled={g.status !== "drawn"} onClick={reveal}>Open my card</button></div>
                )}
              </div>
            </div>
          )}
          {g.me && (
            <div className="card">
              <h4>Your wishlist</h4><p className="hint">One idea per line. Only the person who drew you will see it.</p>
              <textarea rows={4} value={wish} onChange={(e) => setWish(e.target.value)} placeholder={"Filter coffee beans\nA good paperback\nWoolly socks"} />
              <button className="btn small" style={{ marginTop: 10 }} onClick={saveWish}>Save wishlist</button>
            </div>
          )}
          {g.isOrganizer && (
            <div className="card">
              <div className="row" style={{ justifyContent: "space-between" }}><h4>Run the draw</h4>{g.status === "drawn" && <span className="pill green">drawn · Lean verified</span>}</div>
              <p className="hint">Runs an AWS Step Functions workflow. You'll never see the pairs.</p>
              <div className="steps">{STEPS.map(([k, d], i) => (
                <div key={k} className={`step ${run > i ? "done" : run === i ? "run" : ""} ${result?.status === "impossible" && i > 0 && run === 4 ? "fail" : ""}`}><span className="dot" /><b className="mono" style={{ fontSize: 13 }}>{k}</b><span className="hint">{d}</span></div>
              ))}</div>
              {result?.status === "impossible" && <div className="deny"><b>No valid draw exists.</b><br />{result.certificate.givers.join(", ")} can only give to {result.certificate.recipients.join(", ") || "nobody"}. Certificate {result.certificate.leanVerified ? "verified by Lean (Santa.checkHall_sound)" : "not verified"}. Remove a rule and try again.</div>}
              {result?.status === "drawn" && <div className="allow">Drawn with {result.method} in {result.attempts} attempt{result.attempts === 1 ? "" : "s"}. Lean verdict: valid. Every card is now sealed to its giver.</div>}
              {result?.error && <p className="err">{result.error} {result.cause}</p>}
              <button className="btn red" style={{ marginTop: 12 }} onClick={doDraw} disabled={run >= 0 && run < 4}>{g.status === "drawn" ? "Re-draw" : "Run the draw"}</button>
              {g.commitment && <div style={{ marginTop: 16 }}><div className="eyebrow">Draw fingerprint (SHA-256)</div><div className="hash">{g.commitment}</div></div>}
            </div>
          )}
        </div>
        <div style={{ display: "grid", gap: 20 }}>
          <div className="card">
            <h4>People ({g.members.filter((m) => m.active).length})</h4>
            <div className="list" style={{ marginTop: 10 }}>{g.members.map((m) => (
              <div key={m.idx} className="item" style={{ opacity: m.active ? 1 : .5 }}>
                <div><b style={{ textDecoration: m.active ? "none" : "line-through" }}>{m.name}</b>{m.isMe && <span className="hint"> (you)</span>}<div className="hint">{m.hasWishlist ? "wishlist added" : "no wishlist yet"}</div></div>
                {g.isOrganizer && m.active && g.status === "drawn" && <button className="btn small ghost" onClick={() => doDrop(m.idx)}>Drops out</button>}
              </div>
            ))}</div>
            {drop && (drop.error ? <p className="err">{drop.error}</p> : <div className="allow" style={{ marginTop: 12 }}>{drop.dropout} is out. Repair: <b>{drop.method}</b>, {drop.changed} card{drop.changed === 1 ? "" : "s"} changed, re-checked by Lean ({drop.theorem}). Nobody was told who had whom.</div>)}
            {g.exclusions.length > 0 && <><h4 style={{ marginTop: 18 }}>Family rules</h4><div className="chips">{g.exclusions.map(([a, b], k) => <span className="chip" key={k}>{g.members[a]?.name} ↛ {g.members[b]?.name}</span>)}</div></>}
          </div>
          {g.status === "drawn" && (
            <div className="card">
              <img src={E("detective")} width="56" alt="" />
              <h4 style={{ marginTop: 8 }}>Try to peek</h4>
              <p className="hint">Ask the API for someone else's card. Amazon Verified Permissions decides.</p>
              <div className="chips">{others.map((m) => <button key={m.idx} className="chip" style={{ cursor: "pointer" }} onClick={() => doPeek(m.idx)}>{m.name}'s card</button>)}</div>
              {peek && <div className={peek.status === 403 ? "deny" : "allow"} style={{ marginTop: 12, whiteSpace: "pre-wrap" }}>{`HTTP ${peek.status}\n${JSON.stringify({ error: peek.error, decision: peek.decision, determiningPolicies: peek.determiningPolicies }, null, 2)}`}</div>}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function AppShell({ hash }) {
  const [s, setS] = useState(session());
  const parts = hash.replace(/^#\/app\/?/, "").split("/");
  let view;
  if (!s) view = <Auth onDone={setS} />;
  else if (parts[0] === "new") view = <NewGroup s={s} />;
  else if (parts[0] === "g" && parts[1]) view = <Group id={parts[1]} s={s} />;
  else view = <Groups />;
  if (s && parts[0] === "g" && parts[1]) view = <Group key={s.email} id={parts[1]} s={s} />;
  return <div className="app"><Top s={s} /><main><div className="wrap">{s && <Personas onSwitch={setS} />}{view}</div></main></div>;
}
