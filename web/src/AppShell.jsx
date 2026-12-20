import { createContext, useContext, useEffect, useState } from "react";
const SeatCtx = createContext(null);
import {
  Banner, BannerContent, Button, Card, Checkbox, Divider, Dropdown, FlexLayout, FormField, FormFieldLabel, FormFieldHelperText, GridLayout,
  Input, Link, MultilineInput, Option, Pill, Spinner, StackLayout, Step, Stepper, Tag, Text, ToggleButton, ToggleButtonGroup, Tabs, TabBar, TabList, Tab, TabTrigger,
} from "@salt-ds/core";
import { AddUserIcon, ArrowRightIcon, CloseSmallIcon, LockedIcon, RemoveUserIcon, VisibleIcon } from "@salt-ds/icons";
import { api, session, signIn, signUp, signOut, demo, demoLogin, usePersona } from "./api.js";
import { E } from "./Widgets.jsx";
import { ModeToggle, Snow, TagTwine } from "./Landing.jsx";
import confetti from "canvas-confetti";
import { Brand } from "./Brand.jsx";
import { AnimatePresence, motion } from "motion/react";
import { allowed, hallViolator } from "./santa.js";
import { JudgeButton } from "./Judge.jsx";
export { JudgeButton };

const go = (h) => (location.hash = h);
const party = () => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 }, colors: ["#b3261e", "#e2b54a", "#1f4d3a", "#ffffff", "#ff9900"] }); };

// Festive page header shared by every app screen: cranberry band, snow, Fluent 3D art, Bricolage title.
function PageBand({ kicker, title, sub, art = ["christmas_tree", "wrapped_gift"], children }) {
  return (
    <div className="pageband">
      <Snow n={26} />
      <div className="wrap pageband-in">
        <div>
          {kicker && <div className="pageband-kicker">{kicker}</div>}
          <h1 className="pageband-title">{title}</h1>
          {sub && <p className="pageband-sub">{sub}</p>}
          {children}
        </div>
        <div className="pageband-art" aria-hidden>{art.map((a, i) => <img key={a} src={E(a)} alt="" className={`art${i}`} />)}</div>
      </div>
      <SeatSlot />
    </div>
  );
}
const seatArt = ["wrapped_gift", "ribbon", "bell", "christmas_tree", "snowman"];
const papers = ["cream", "kraft", "pine", "cream", "kraft"];

function Stamp({ art }) {
  return <span className="gtag-stamp" aria-hidden><span className="gtag-stamp-in"><img src={E(art)} alt="" /></span></span>;
}

function SectionTitle({ art, children }) {
  return <div className="exchange-heading"><Stamp art={art} /><Text styleAs="h4">{children}</Text></div>;
}

function Top({ s }) {
  return (
    <header className="topbar"><div className="wrap topbar-in">
      <Brand />
      <FlexLayout gap={1} align="center">
        {s && <Link href="#/app" color="secondary" underline="never">My groups</Link>}
        {s && <Text className="account-name" color="secondary" styleAs="label">{s.name || s.email}</Text>}
        <ModeToggle />
        {s && <Button appearance="bordered" onClick={() => { signOut(); location.hash = "#/app"; location.reload(); }}>Sign out</Button>}
      </FlexLayout>
    </div></header>
  );
}

function SeatSlot() { const on = useContext(SeatCtx); return on ? <div className="wrap"><Seats onSwitch={on} /></div> : null; }
function Seats({ onSwitch }) {
  const d = demo();
  if (!d) return null;
  const cur = Number(localStorage.getItem("santa.persona") || 0);
  return (
    <div className="seats">
      <div className="seats-head"><b>Judge mode</b><span>Pick a seat. Five real Cognito accounts, and each one only ever sees its own sealed card.</span></div>
      <div className="seat-row">
        {d.personas.map((p, i) => (
          <button key={i} aria-pressed={i === cur} className={`seat gtag-wrap ${papers[i]}`} onClick={() => { usePersona(i); onSwitch(session()); }} style={{ rotate: `${[-3, 2, -1, 3, -2][i % 5]}deg` }}>
            <TagTwine />
            <span className="gtag-tape" />
            <span className="gtag">
              <span className="gtag-eyelet" />
              <span className="gtag-body">
                <span className="gtag-name">{p.name.replace(" (judge)", "")}</span>
                <span className="gtag-lbl">{p.name.includes("judge") ? "Judge · organiser" : p.city}</span>
              </span>
              <Stamp art={seatArt[i]} />
            </span>
            {i === cur && <span className="seat-stamp">You're here</span>}
          </button>
        ))}
      </div>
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
  const field = (k, label, props = {}) => (
    <FormField><FormFieldLabel>{label}</FormFieldLabel><Input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} inputProps={props} bordered /></FormField>
  );
  return (
    <>
    <PageBand kicker="Sorted" title="Join the exchange." sub="Sign in with Amazon Cognito, or skip all that if you're judging." art={["santa_claus", "wrapped_gift"]} />
    <div className="authbox">
      <StackLayout gap={3}>
        <Card>
          <StackLayout gap={2}>
            <Text styleAs="h2">Judging this entry?</Text>
            <Text color="secondary">Skip sign-up. We'll create five real accounts and a ready group with a family rule, so you can run the draw and switch between people.</Text>
            <JudgeButton />
          </StackLayout>
        </Card>
        <Card>
          <form onSubmit={submit}>
            <StackLayout gap={2}>
              <Tabs value={mode} onChange={(_, v) => setMode(v)}>
                <TabBar divider><TabList appearance="transparent"><Tab value="up"><TabTrigger>Create account</TabTrigger></Tab><Tab value="in"><TabTrigger>Sign in</TabTrigger></Tab></TabList></TabBar>
              </Tabs>
              {mode === "up" && field("name", "Your name", { placeholder: "Meera" })}
              {field("email", "Email", { type: "email", required: true, placeholder: "you@example.com" })}
              {field("password", "Password", { type: "password", required: true, minLength: 8 })}
              {err && <Banner status="error"><BannerContent><Text>{err}</Text></BannerContent></Banner>}
              <Button type="submit" sentiment="accented" disabled={busy}>{busy ? "One moment…" : mode === "up" ? "Create account" : "Sign in"}</Button>
              <Text color="secondary" styleAs="label">Sign-in by Amazon Cognito. Use the same email your organiser added to the group.</Text>
            </StackLayout>
          </form>
        </Card>
      </StackLayout>
    </div>
    </>
  );
}

function Groups() {
  const [g, setG] = useState(null);
  useEffect(() => { api("GET", "/me/groups").then((r) => setG(r.data.groups ?? [])); }, []);
  return (
    <StackLayout gap={3}>
      <PageBand kicker="Your exchanges" title="Who's in the bowl this year?" sub="Every group you organise or belong to." art={["christmas_tree", "bell"]}>
        <Button className="band-btn" onClick={() => go("#/app/new")}>Start a new exchange <ArrowRightIcon aria-hidden /></Button>
      </PageBand>
      {!g ? <Spinner aria-label="loading" /> : g.length === 0 ? (
        <Card><StackLayout gap={2} align="center"><img src={E("christmas_tree")} width="88" alt="" /><Text>No groups yet. Start one and add your friends' emails.</Text><Button onClick={() => go("#/app/new")}>Start a group</Button></StackLayout></Card>
      ) : (
        <GridLayout columns={{ xs: 1, md: 2 }} gap={2}>{g.map((x) => (
          <Card key={x.id} hoverable interactable onClick={() => go(`#/app/g/${x.id}`)} style={{ cursor: "pointer" }}>
            <div className="row-between"><StackLayout gap={0}><Text styleAs="h4">{x.name}</Text><Text color="secondary">Exchange on {x.exchangeDate}</Text></StackLayout><Tag category={x.role === "organiser" ? 3 : 10} variant="secondary">{x.role}</Tag></div>
          </Card>
        ))}</GridLayout>
      )}
    </StackLayout>
  );
}

function NewGroup({ s }) {
  const [name, setName] = useState("Class of '22 Secret Santa");
  const [budget, setBudget] = useState("800");
  const [date, setDate] = useState("2026-12-25");
  const [plays, setPlays] = useState(true);
  const [me, setMe] = useState("");
  const [people, setPeople] = useState([{ name: "", email: "" }, { name: "", email: "" }, { name: "", email: "" }]);
  const [excl, setExcl] = useState([]);
  const [pick, setPick] = useState({ a: null, b: null, both: true });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const roster = [...(plays ? [{ name: me || (s.name && !s.name.startsWith("judge-") ? s.name : s.email.split("@")[0].replace(/^judge-.*/, "You")), email: s.email }] : []), ...people.filter((p) => p.email)];
  const nm = (i) => roster[i]?.name || roster[i]?.email;
  const addExcl = () => {
    const { a, b } = pick;
    if (a == null || b == null || a === b) return;
    const add = [[a, b], ...(pick.both ? [[b, a]] : [])].filter(([x, y]) => !excl.some(([p, q]) => p === x && q === y));
    setExcl([...excl, ...add]);
  };
  const create = async () => {
    setErr(""); setBusy(true);
    const r = await api("POST", "/groups", { name, budget: Number(budget), exchangeDate: date, organizerPlays: plays, organizerName: me, members: people.filter((p) => p.email), exclusions: excl });
    setBusy(false);
    if (r.ok) go(`#/app/g/${r.data.id}`); else setErr(r.data.error || "Could not create group");
  };
  const sel = (k, ph) => (
    <Dropdown placeholder={ph} bordered value={pick[k] == null ? "" : nm(pick[k])} selected={pick[k] == null ? [] : [pick[k]]} onSelectionChange={(_, v) => setPick({ ...pick, [k]: v[0] })}>
      {roster.map((p, i) => <Option key={i} value={i}>{p.name || p.email}</Option>)}
    </Dropdown>
  );
  // ── Step-by-step onboarding ──
  const [step, setStep] = useState(0);
  const okEmail = (e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
  const filled = people.filter((p) => p.email);
  const A = allowed(roster.length, excl);
  const stuck = roster.length >= 2 ? hallViolator(A) : null;
  const valid = [
    name.trim().length > 0,
    Number(budget) > 0 && !!date && (!plays || true),
    roster.length >= 3 && filled.every((p) => okEmail(p.email)),
    !stuck,
    roster.length >= 3 && !stuck,
  ];
  const next = () => { if (valid[step] && step < 4) setStep(step + 1); };
  const wrap = async () => {
    setErr(""); setBusy(true);
    const r = await api("POST", "/groups", { name, budget: Number(budget), exchangeDate: date, organizerPlays: plays, organizerName: me, members: filled, exclusions: excl });
    if (r.ok) { party(); setTimeout(() => go(`#/app/g/${r.data.id}`), 900); } else { setBusy(false); setErr(r.data.error || "Could not create group"); }
  };
  const fmtDate = (d) => { try { return new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); } catch { return d; } };
  const W = WSTEPS[step];
  return (
    <StackLayout gap={2}>
      <PageBand kicker={`New exchange · step ${step + 1} of ${WSTEPS.length}`} title="Fill the bowl." art={["card_file_box", "wrapped_gift"]}>
        <ol className="wiz-rail">
          {WSTEPS.map((w, i) => (
            <li key={w.k} className={i === step ? "on" : i < step ? "done" : ""}>
              <button type="button" disabled={i > step} onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}>
                <span className="wiz-dot"><img src={E(w.emoji)} alt="" width="34" height="34" />{i < step && <i aria-hidden>✓</i>}</span>
                <span className="wiz-lbl">{w.t}</span>
              </button>
            </li>
          ))}
        </ol>
      </PageBand>
      <div className="wiz">
        <Card className="wiz-card">
          <form onSubmit={(e) => { e.preventDefault(); step < 4 ? next() : wrap(); }}>
            <div className="wiz-head"><img src={E(W.emoji)} alt="" width="64" height="64" /><div><div className="wiz-kicker">Step {step + 1}</div><h2 className="wiz-q">{W.h}</h2></div></div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step} className="wiz-body" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                {step === 0 && (
                  <StackLayout gap={2}>
                    <FormField><FormFieldLabel>Group name</FormFieldLabel><Input bordered className="wiz-big" value={name} onChange={(e) => setName(e.target.value)} inputProps={{ autoFocus: true }} /></FormField>
                    <div><Text styleAs="label" color="secondary">Or pick one</Text>
                      <FlexLayout gap={1} wrap className="wiz-chips">{["Class of '22 Secret Santa", "Flatmates' Christmas", "Cousins' Secret Santa", "Team winter swap"].map((n) => <button type="button" key={n} className={`wiz-chip ${name === n ? "on" : ""}`} onClick={() => setName(n)}>{n}</button>)}</FlexLayout></div>
                  </StackLayout>
                )}
                {step === 1 && (
                  <StackLayout gap={2}>
                    <div><Text styleAs="label" color="secondary">Budget per gift</Text>
                      <FlexLayout gap={1} wrap className="wiz-chips">{["500", "800", "1000", "1500", "2000"].map((b) => <button type="button" key={b} className={`wiz-chip money ${budget === b ? "on" : ""}`} onClick={() => setBudget(b)}>₹{Number(b).toLocaleString("en-IN")}</button>)}</FlexLayout></div>
                    <GridLayout columns={2} gap={2}>
                      <FormField><FormFieldLabel>Or any amount (₹)</FormFieldLabel><Input bordered value={budget} onChange={(e) => setBudget(e.target.value.replace(/\D/g, ""))} inputProps={{ inputMode: "numeric" }} /></FormField>
                      <FormField><FormFieldLabel>Swap day</FormFieldLabel><Input bordered value={date} onChange={(e) => setDate(e.target.value)} inputProps={{ type: "date" }} /></FormField>
                    </GridLayout>
                    <Checkbox checked={plays} onChange={() => setPlays(!plays)} label="I'm playing too (I'll still never see the pairs)" />
                    {plays && <FormField><FormFieldLabel>Your name, as friends know you</FormFieldLabel><Input bordered value={me} onChange={(e) => setMe(e.target.value)} inputProps={{ placeholder: s.email.split("@")[0] }} /></FormField>}
                  </StackLayout>
                )}
                {step === 2 && (
                  <StackLayout gap={1.5}>
                    {people.map((p, i) => (
                      <div key={i} className="wiz-person">
                        <span className="wiz-num">{i + 1}</span>
                        <Input bordered className="grow" value={p.name} onChange={(e) => setPeople(people.map((q, j) => (j === i ? { ...q, name: e.target.value } : q)))} inputProps={{ placeholder: "Name", "aria-label": `Friend ${i + 1} name` }} />
                        <Input bordered className="grow" validationStatus={p.email && !okEmail(p.email) ? "error" : undefined} value={p.email} onChange={(e) => setPeople(people.map((q, j) => (j === i ? { ...q, email: e.target.value.trim() } : q)))} inputProps={{ placeholder: "email@example.com", type: "email", "aria-label": `Friend ${i + 1} email` }} />
                        <Button appearance="transparent" aria-label="Remove" onClick={() => setPeople(people.filter((_, j) => j !== i))}><RemoveUserIcon aria-hidden /></Button>
                      </div>
                    ))}
                    <FlexLayout gap={2} align="center" wrap>
                      <Button appearance="bordered" onClick={() => setPeople([...people, { name: "", email: "" }])}><AddUserIcon aria-hidden /> Add a friend</Button>
                      <Text color="secondary" styleAs="label">{roster.length < 3 ? `${3 - roster.length} more to go: a Secret Santa needs at least three people.` : `${roster.length} people in the bowl.`}</Text>
                    </FlexLayout>
                  </StackLayout>
                )}
                {step === 3 && (
                  <StackLayout gap={2}>
                    <Text color="secondary">Couples, siblings, last year's pair. Skip this if there's nobody.</Text>
                    <GridLayout columns={2} gap={1}>{sel("a", "Who…")}{sel("b", "…mustn't draw")}</GridLayout>
                    <FlexLayout gap={2} align="center"><Checkbox checked={pick.both} onChange={() => setPick({ ...pick, both: !pick.both })} label="Both ways" /><Button appearance="bordered" onClick={addExcl}>Add rule</Button></FlexLayout>
                    <FlexLayout gap={1} wrap>{excl.map(([a, b], k) => <Pill key={k} onClick={() => setExcl(excl.filter((_, j) => j !== k))}>{nm(a)} can't draw {nm(b)} <CloseSmallIcon aria-hidden /></Pill>)}</FlexLayout>
                    {stuck
                      ? <Banner status="warning"><BannerContent><Text><strong>No fair draw exists with these rules.</strong> {stuck.givers.map(nm).join(", ")} can only give to {stuck.recips.map(nm).join(", ") || "nobody"}. Remove a rule to continue.</Text></BannerContent></Banner>
                      : <Banner status="success"><BannerContent><Text>A fair draw is still possible. We check this with Hall's theorem, and Lean re-checks it on AWS.</Text></BannerContent></Banner>}
                  </StackLayout>
                )}
                {step === 4 && (
                  <StackLayout gap={1.5}>
                    <div className="wiz-sum"><span>Group</span><b>{name}</b></div>
                    <div className="wiz-sum"><span>Budget and day</span><b>₹{Number(budget).toLocaleString("en-IN")} · {fmtDate(date)}</b></div>
                    <div className="wiz-sum"><span>People</span><b>{roster.map((p) => p.name || p.email).join(", ")}</b></div>
                    <div className="wiz-sum"><span>Rules</span><b>{excl.length ? `${excl.length} pair${excl.length > 1 ? "s" : ""} kept apart` : "None"}</b></div>
                    <Text color="secondary">Next you'll run the draw. Lean checks it, KMS seals each card to its giver, and from then on even you can't see who drew whom.</Text>
                    {err && <Banner status="error"><BannerContent><Text>{err}</Text></BannerContent></Banner>}
                  </StackLayout>
                )}
              </motion.div>
            </AnimatePresence>
            <div className="wiz-nav">
              <Button appearance="bordered" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
              {step < 4
                ? <Button type="submit" sentiment="accented" disabled={!valid[step]}>Next: {WSTEPS[step + 1].t} <ArrowRightIcon aria-hidden /></Button>
                : <Button type="submit" sentiment="accented" disabled={busy || !valid[4]}>{busy ? "Wrapping it up…" : `Wrap it up: seal the bowl of ${roster.length}`}</Button>}
            </div>
          </form>
        </Card>
        <Invite name={name} budget={budget} date={fmtDate(date)} roster={roster} excl={excl} nm={nm} />
      </div>
    </StackLayout>
  );
}

const WSTEPS = [
  { k: "name", emoji: "ribbon", t: "Name it", h: "What's this exchange called?" },
  { k: "when", emoji: "spiral_calendar", t: "Budget and day", h: "How much, and when do you swap?" },
  { k: "who", emoji: "busts_in_silhouette", t: "Who's in", h: "Drop everyone's name in the bowl." },
  { k: "rules", emoji: "balance_scale", t: "Family rules", h: "Anyone who mustn't draw each other?" },
  { k: "wrap", emoji: "wrapped_gift", t: "Wrap it up", h: "Check it over, then seal the bowl." },
];

// Live preview: a handwritten invitation that fills in as you go.
function Invite({ name, budget, date, roster, excl, nm }) {
  return (
    <aside className="invite" aria-label="Preview">
      <span className="gtag-tape" />
      <div className="invite-kicker">You're invited to</div>
      <div className="invite-name">{name || "…"}</div>
      <div className="invite-meta"><span>₹{Number(budget || 0).toLocaleString("en-IN")} each</span><span>Swap on {date}</span></div>
      <div className="invite-bowl">
        {roster.length === 0 && <span className="invite-empty">The bowl is empty.</span>}
        {roster.map((p, i) => <span key={i} className="invite-chit" style={{ rotate: `${((i * 37) % 11) - 5}deg` }}>{p.name || p.email.split("@")[0]}</span>)}
      </div>
      {excl.length > 0 && <div className="invite-rules">{excl.filter(([a, b]) => a < b || !excl.some(([x, y]) => x === b && y === a)).map(([a, b], k) => <span key={k}>{nm(a)} <i>✕</i> {nm(b)}</span>)}</div>}
      <div className="invite-seal"><img src={E("locked_with_key")} alt="" width="40" height="40" /><span>Sealed with AWS KMS<br />Checked by Lean 4</span></div>
    </aside>
  );
}

const STEPS = [["CheckFeasible", "Hall's condition: is a draw possible at all?"], ["Sample", "Shuffle with a CSPRNG until valid"], ["LeanVerify", "Lean 4 checker: theorem Santa.check_iff"], ["Seal", "Encrypt each card to its giver with KMS"]];

function Group({ id }) {
  const [g, setG] = useState(null); const [err, setErr] = useState("");
  const [run, setRun] = useState(-1); const [result, setResult] = useState(null);
  const [mine, setMine] = useState(null); const [open, setOpen] = useState(false);
  const [peek, setPeek] = useState(null); const [wish, setWish] = useState(""); const [saved, setSaved] = useState(false);
  const [drop, setDrop] = useState(null);
  const load = async () => {
    const r = await api("GET", `/groups/${id}`);
    if (!r.ok) return setErr(r.data.error || "Not allowed");
    setG(r.data); setWish((r.data.me?.wishlist ?? []).join("\n"));
  };
  useEffect(() => { load(); }, [id]);
  if (err) return <Banner status="error"><BannerContent><Text>{err}</Text></BannerContent></Banner>;
  if (!g) return <Spinner aria-label="loading" />;
  const doDraw = async () => {
    setResult(null); setRun(0);
    const t = setInterval(() => setRun((k) => Math.min(k + 1, 3)), 450);
    const r = await api("POST", `/groups/${id}/draw`);
    clearInterval(t); setRun(4); setResult(r.data); if (r.data?.status === "drawn") party(); load();
  };
  const reveal = async () => { const r = await api("GET", `/groups/${id}/assignment`); setMine(r.data); setTimeout(() => { setOpen(true); if (r.data?.recipient) party(); }, 50); };
  const doPeek = async (idx) => { const r = await api("GET", `/groups/${id}/assignment/${idx}`); setPeek({ status: r.status, ...r.data }); };
  const saveWish = async () => { await api("PUT", `/groups/${id}/wishlist`, { wishlist: wish.split("\n").map((x) => x.trim()).filter(Boolean) }); setSaved(true); setTimeout(() => setSaved(false), 2000); load(); };
  const doDrop = async (idx) => { const r = await api("POST", `/groups/${id}/dropout`, { member: idx }); setDrop(r.data); load(); };
  const others = g.members.filter((m) => !m.isMe && m.active);
  const impossible = result?.status === "impossible";
  const stage = (i) => (run > i ? "completed" : run === i ? "inprogress" : "pending");
  return (
    <StackLayout gap={2} className="exchange">
      <PageBand kicker={`${g.isOrganizer ? "You organise this" : "You're in this"} · ₹${g.budget} budget · swap on ${g.exchangeDate}`} title={g.name} art={g.status === "drawn" ? ["santa_claus", "party_popper", "wrapped_gift", "sparkles"] : ["santa_claus", "christmas_tree", "wrapped_gift", "sparkles"]} />
      <div className="cols2">
        <StackLayout gap={2}>
          {g.me && (
            <Card className="reveal-card">
              <StackLayout gap={2} align="center">
                <div className="winter-post" aria-hidden>
                  <img src={E("snowman")} alt="" />
                  <img src={E(open ? "love_letter" : "envelope")} alt="" className={open ? "open" : ""} />
                  <img src={E("christmas_tree")} alt="" />
                  <img src={E("wrapped_gift")} alt="" />
                  <img src={E("sparkles")} alt="" />
                </div>
                {mine?.recipient ? (
                  <StackLayout gap={1} align="center">
                    <Text color="secondary">You're buying for</Text>
                    <Text className="giftee">{mine.recipient.name}</Text>
                    <Text color="secondary">Budget ₹{mine.budget} · swap on {mine.exchangeDate}</Text>
                    {mine.recipient.wishlist?.length ? <FlexLayout gap={1} wrap justify="center">{mine.recipient.wishlist.map((w, i) => <Tag key={i} bordered>{w}</Tag>)}</FlexLayout> : <Text color="secondary">No wishlist yet. Surprise them.</Text>}
                    <Text styleAs="label" color="secondary">Verified Permissions said <strong>{mine.cedar?.decision}</strong> via <code>{mine.cedar?.policies?.join(", ")}</code></Text>
                  </StackLayout>
                ) : mine?.error ? <Banner status="error"><BannerContent><Text>{mine.error}</Text></BannerContent></Banner> : (
                  <StackLayout gap={1} align="center">
                    <Text>{g.status === "drawn" ? "Your card is sealed. Only you can open it." : "Waiting for the organiser to run the draw."}</Text>
                    <Button sentiment="accented" disabled={g.status !== "drawn"} onClick={reveal}><VisibleIcon aria-hidden /> Open my card</Button>
                  </StackLayout>
                )}
              </StackLayout>
            </Card>
          )}
          {g.isOrganizer && (
            <Card>
              <StackLayout gap={2}>
                <div className="row-between"><SectionTitle art="party_popper">Run the draw</SectionTitle>{g.status === "drawn" && <Tag category={3} variant="secondary">Drawn · Lean verified</Tag>}</div>
                <Text color="secondary">Runs an AWS Step Functions workflow. You'll never see the pairs.</Text>
                <Stepper orientation="vertical">
                  {STEPS.map(([k, d], i) => <Step key={k} label={k} description={d} stage={run === -1 ? (g.status === "drawn" ? "completed" : "pending") : stage(i)} status={impossible && run === 4 && i > 0 ? "error" : undefined} />)}
                </Stepper>
                {impossible && <Banner status="error"><BannerContent><Text><strong>No valid draw exists.</strong> {result.certificate.givers.join(", ")} can only give to {result.certificate.recipients.join(", ") || "nobody"}. Certificate {result.certificate.leanVerified ? "verified by Lean (Santa.checkHall_sound)" : "not verified"}. Remove a rule and try again.</Text></BannerContent></Banner>}
                {result?.status === "drawn" && <Banner status="success"><BannerContent><Text>Drawn by {result.method} in {result.attempts} attempt{result.attempts === 1 ? "" : "s"}. Lean verdict: valid. Every card is now sealed to its giver.</Text></BannerContent></Banner>}
                {result?.error && <Banner status="error"><BannerContent><Text>{result.error} {result.cause}</Text></BannerContent></Banner>}
                <Button sentiment="accented" onClick={doDraw} disabled={run >= 0 && run < 4}>{g.status === "drawn" ? "Re-draw" : "Run the draw"}</Button>
                {g.commitment && <StackLayout gap={0.5}><Text styleAs="label" color="secondary">Draw fingerprint (SHA-256)</Text><div className="hash">{g.commitment}</div></StackLayout>}
              </StackLayout>
            </Card>
          )}
          {g.me && (
            <Card>
              <StackLayout gap={1}>
                <SectionTitle art="scroll">Your wishlist</SectionTitle>
                <FormField><FormFieldLabel>One idea per line</FormFieldLabel>
                  <MultilineInput bordered rows={4} value={wish} onChange={(e) => setWish(e.target.value)} textAreaProps={{ placeholder: "Filter coffee beans\nA good paperback" }} />
                  <FormFieldHelperText>Only the person who drew you will see it.</FormFieldHelperText></FormField>
                <FlexLayout gap={1} align="center"><Button appearance="bordered" onClick={saveWish}>Save wishlist</Button>{saved && <Text color="success" styleAs="label">Saved</Text>}</FlexLayout>
              </StackLayout>
            </Card>
          )}
        </StackLayout>
        <StackLayout gap={2}>
          <Card>
            <StackLayout gap={1}>
              <SectionTitle art="scarf">People ({g.members.filter((m) => m.active).length})</SectionTitle>
              {g.members.map((m) => (
                <div key={m.idx} className="row-between" style={{ opacity: m.active ? 1 : 0.5, padding: "6px 0" }}>
                  <FlexLayout gap={1} align="center"><img className="member-art" src={E(seatArt[m.idx % seatArt.length])} alt="" />
                    <StackLayout gap={0}><Text style={{ textDecoration: m.active ? "none" : "line-through" }}><strong>{m.name}</strong>{m.isMe && !m.name.includes("(you") && !m.name.includes("judge") && " (you)"}</Text><Text styleAs="label" color="secondary">{m.hasWishlist ? "Wishlist added" : "No wishlist yet"}</Text></StackLayout></FlexLayout>
                  {g.isOrganizer && m.active && g.status === "drawn" && <Button appearance="transparent" sentiment="negative" onClick={() => doDrop(m.idx)}>Drops out</Button>}
                </div>
              ))}
              {drop && (drop.error ? <Banner status="error"><BannerContent><Text>{drop.error}</Text></BannerContent></Banner> : <Banner status="success"><BannerContent><Text>{drop.dropout} is out. Repair: <strong>{drop.method}</strong>, {drop.changed} card{drop.changed === 1 ? "" : "s"} changed, re-checked by Lean ({drop.theorem}). Nobody was told who had whom.</Text></BannerContent></Banner>)}
              {g.exclusions.length > 0 && <><Divider variant="tertiary" /><SectionTitle art="bell">Family rules</SectionTitle><FlexLayout gap={1} wrap>{g.exclusions.map(([a, b], k) => <Tag key={k} bordered>{g.members[a]?.name} can’t draw {g.members[b]?.name}</Tag>)}</FlexLayout></>}
            </StackLayout>
          </Card>
          {g.status === "drawn" && (
            <Card>
              <StackLayout gap={1}>
                <SectionTitle art="detective">Try to peek</SectionTitle>
                <Text color="secondary">Ask the API for someone else's card. Amazon Verified Permissions decides.</Text>
                <FlexLayout gap={1} wrap>{others.map((m) => <Button key={m.idx} appearance="bordered" onClick={() => doPeek(m.idx)}>{m.name}'s card</Button>)}</FlexLayout>
                {peek && <Banner status={peek.status === 403 ? "error" : "success"}><BannerContent><pre className="json">{`HTTP ${peek.status}\n${JSON.stringify({ error: peek.error, decision: peek.decision, determiningPolicies: peek.determiningPolicies }, null, 2)}`}</pre></BannerContent></Banner>}
              </StackLayout>
            </Card>
          )}
        </StackLayout>
      </div>
    </StackLayout>
  );
}

export default function AppShell({ hash }) {
  const [s, setS] = useState(session());
  const parts = hash.replace(/^#\/app\/?/, "").split("/");
  let view;
  if (!s) view = <Auth onDone={setS} />;
  else if (parts[0] === "new") view = <NewGroup s={s} />;
  else if (parts[0] === "g" && parts[1]) view = <Group key={s.email} id={parts[1]} />;
  else view = <Groups />;
  return <div className="app"><Top s={s} /><main><SeatCtx.Provider value={s ? setS : null}><div className="wrap app-col">{view}</div></SeatCtx.Provider></main></div>;
}
