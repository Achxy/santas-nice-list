import { useEffect, useMemo, useRef, useState } from "react";
import { CycleRing } from "./Rough.jsx";
import { allowed, hallViolator, shuffle, drawValid } from "./santa.js";

const E = (n) => `/assets/emoji/${n}_3d.png`;
const FRIENDS = ["Achu", "Aryan", "Meera", "Kabir", "Diya", "Rohan", "Anjali", "Farhan"];

function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: .12 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function Snow() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, ctx = c.getContext("2d");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w, h, raf;
    const flakes = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 2.2, s: .2 + Math.random() * .6, d: Math.random() * 6 }));
    const size = () => { w = c.width = c.offsetWidth * devicePixelRatio; h = c.height = c.offsetHeight * devicePixelRatio; };
    size(); addEventListener("resize", size);
    const tick = (t) => {
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = "rgba(255,253,248,.95)";
      ctx.shadowColor = "rgba(80,60,30,.25)"; ctx.shadowBlur = 3;
      for (const f of flakes) {
        f.y += f.s / 900; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
        const x = (f.x + Math.sin(t / 2200 + f.d) * .01) * w;
        ctx.beginPath(); ctx.arc(x, f.y * h, f.r * devicePixelRatio, 0, 7); ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); };
  }, []);
  return <canvas className="snow" ref={ref} aria-hidden />;
}

function Nav() {
  const [s, setS] = useState(false);
  useEffect(() => { const on = () => setS(scrollY > 10); addEventListener("scroll", on); return () => removeEventListener("scroll", on); }, []);
  return (
    <header className={`nav ${s ? "scrolled" : ""}`}>
      <div className="wrap">
        <a className="logo" href="#"><img src={E("wrapped_gift")} alt="" />Sorted<i>.</i></a>
        <nav>
          <a href="#problem">The problem</a><a href="#proof">The proof</a><a href="#private">No peeking</a><a href="#aws">On AWS</a>
          <a className="btn small red" href="#/app">Start a draw →</a>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const on = (e) => {
      const x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5);
      el.querySelectorAll(".float").forEach((f, i) => { const k = (i + 1) * 9; f.style.transform = `translate(${x * k}px, ${y * k + scrollY * (.05 * (i + 1))}px) rotate(${x * (i % 2 ? 6 : -6)}deg)`; });
    };
    addEventListener("pointermove", on); return () => removeEventListener("pointermove", on);
  }, []);
  return (
    <section className="hero" ref={ref}>
      <Snow />
      <img className="float f1" src={E("wrapped_gift")} alt="" />
      <img className="float f2" src={E("christmas_tree")} alt="" />
      <img className="float f3" src={E("locked_with_key")} alt="" />
      <img className="float f4" src={E("snowflake")} alt="" />
      <div className="wrap" style={{ position: "relative" }}>
        <div className="eyebrow">Secret Santa for friends who moved cities</div>
        <h1>Secret Santa,<br /><em>proven.</em></h1>
        <p className="lede">Remember the chits in a bowl? Sorted runs the same game for friends in Bengaluru, Delhi and Pune. A Lean&nbsp;4 proof checks every draw, and nobody, not even the organiser, can see who drew whom.</p>
        <div className="ctas">
          <a className="btn red" href="#/app">Start your group's draw →</a>
          <a className="btn ghost" href="#problem">Why a proof?</a>
        </div>
        <div className="badges">
          {["Lean 4 verified checker", "Cedar · Amazon Verified Permissions", "AWS Step Functions", "AWS KMS sealed", "Amazon Cognito", "Lambda · DynamoDB"].map((b) => <span className="badge" key={b}>{b}</span>)}
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const items = ["theorem Santa.check_iff", "theorem Santa.checkHall_sound", "theorem Santa.Dropout.splice_valid", "3,000 random groups: JS and Lean agree", "Cedar policy: forbid unless giver", "KMS encryption context = giver", "SHA-256 draw commitment"];
  return <div className="marquee" aria-hidden><div>{[...items, ...items].map((t, i) => <span key={i}>{t}</span>)}</div></div>;
}

function Story() {
  const chits = [
    ["Achu", "Bengaluru", 8, 12, -8], ["Meera", "Delhi", 52, 6, 6], ["Kabir", "Pune", 22, 40, 3], ["Diya", "Kochi", 60, 38, -5],
    ["Aryan", "Hyderabad", 6, 68, 5], ["Farhan", "Mumbai", 44, 70, -4], ["Anjali", "Chennai", 70, 66, 8],
  ];
  return (
    <section className="sec">
      <div className="wrap story">
        <div className="reveal">
          <div className="eyebrow">Who it's for</div>
          <h2 className="serif" style={{ fontSize: "clamp(44px,6vw,80px)", lineHeight: .95, margin: "14px 0 24px", letterSpacing: "-.025em" }}>The class group chat, five Decembers later.</h2>
          <p>In Indian colleges the game is simple: names on chits, a bowl, a week of secret gifts, and a reveal at the Christmas party. Then everyone graduates and moves to a different city. There's no bowl any more, and somebody has to "just do the draw", which means somebody knows everything.</p>
          <blockquote>"The main aim of the game is to bond as a class."<cite>Staff co-ordinator, Kristu Jayanti College, Deccan Herald, 2012</cite></blockquote>
          <p>Big platforms have struggled with this too. RedditGifts, which once matched more than 250,000 people, was shut down in 2021, and Imgur dropped its Secret Santa in 2024, citing privacy concerns. <a className="hint" href="https://www.npr.org/2024/12/23/nx-s1-5235596/reddit-secret-santa-gift-exchange-christmas">NPR, Dec 2024</a></p>
        </div>
        <div className="bowl reveal" aria-hidden>
          <img src={E("card_file_box")} alt="" style={{ position: "absolute", width: "46%", left: "27%", top: "28%", filter: "drop-shadow(0 30px 30px rgba(60,40,20,.25))" }} />
          {chits.map(([n, c, x, y, r]) => (
            <div key={n} className="chit" style={{ left: `${x}%`, top: `${y}%`, transform: `rotate(${r}deg)` }}>{n}<span className="city">{c}</span></div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HatWidget() {
  const [f, setF] = useState(null);
  const [tally, setTally] = useState({ tries: 0, fails: 0 });
  const pull = () => {
    const p = shuffle([...FRIENDS.keys()]);
    const bad = p.some((r, i) => r === i);
    setF(p); setTally((t) => ({ tries: t.tries + 1, fails: t.fails + (bad ? 1 : 0) }));
  };
  const pull100 = () => {
    let fails = 0;
    for (let k = 0; k < 100; k++) { const p = shuffle([...FRIENDS.keys()]); if (p.some((r, i) => r === i)) fails++; }
    setTally((t) => ({ tries: t.tries + 100, fails: t.fails + fails }));
  };
  const rate = tally.tries ? (100 * tally.fails) / tally.tries : 0;
  return (
    <div className="card">
      <h4>Pull eight chits from the hat</h4>
      <div className="hint">A red card means someone drew their own name, so the whole draw is void.</div>
      <div className="hat">
        {FRIENDS.map((n, i) => (
          <div key={n} className={`pair ${f && f[i] === i ? "bad" : ""}`}>
            <div>{n}</div><div className="hint">gives to</div><div className="to">{f ? FRIENDS[f[i]] : "?"}</div>
          </div>
        ))}
      </div>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row"><button className="btn small" onClick={pull}>Pull the chits</button><button className="btn small ghost" onClick={pull100}>Pull 100 times</button></div>
        <div className="mono" style={{ fontSize: 13 }}>{tally.fails}/{tally.tries} failed · {rate.toFixed(1)}% <span className="hint">(theory: 63.2%)</span></div>
      </div>
      <div className="meter" style={{ marginTop: 12 }}><i style={{ width: `${rate}%` }} /></div>
    </div>
  );
}

function HallWidget() {
  const people = ["Asha", "Bilal", "Chitra", "Dev"];
  const rules = [
    { id: "ab", label: "Asha & Bilal are married", pairs: [[0, 1], [1, 0]] },
    { id: "ad", label: "Asha & Dev are siblings", pairs: [[0, 3], [3, 0]] },
    { id: "bd", label: "Bilal had Dev last year", pairs: [[1, 3], [3, 1]] },
  ];
  const [on, setOn] = useState({ ab: true, ad: false, bd: false });
  const forb = rules.filter((r) => on[r.id]).flatMap((r) => r.pairs);
  const v = hallViolator(allowed(4, forb));
  const f = useMemo(() => (v ? null : drawValid(4, forb)), [JSON.stringify(forb)]);
  return (
    <div className="card">
      <h4>Add the family rules</h4>
      <div className="chips" style={{ margin: "12px 0 18px" }}>
        {rules.map((r) => (
          <label key={r.id} className="chip" style={{ cursor: "pointer", borderColor: on[r.id] ? "var(--ink)" : undefined }}>
            <input type="checkbox" checked={on[r.id]} onChange={() => setOn({ ...on, [r.id]: !on[r.id] })} style={{ width: "auto" }} />{r.label}
          </label>
        ))}
      </div>
      {v ? (
        <div className="deny">
          <b>No valid draw exists.</b><br />
          {v.givers.map((g) => people[g]).join(" and ")} can only give to {v.recips.length ? v.recips.map((r) => people[r]).join(" and ") : "nobody"}:{" "}
          {v.givers.length} people, {v.recips.length} option{v.recips.length === 1 ? "" : "s"}.<br />
          <span style={{ opacity: .8 }}>Certificate checked by <b>Santa.checkHall_sound</b></span>
        </div>
      ) : (
        <div className="allow">
          <b>A valid draw exists.</b> One of them: {f && f.map((r, i) => `${people[i]} → ${people[r]}`).join(", ")}<br />
          <span style={{ opacity: .8 }}>Accepted by <b>Santa.check</b>, proven sound and complete</span>
        </div>
      )}
    </div>
  );
}

function SpliceWidget() {
  const names = ["Achu", "Meera", "Kabir", "Diya", "Rohan", "Anjali"];
  const [f, setF] = useState([2, 0, 1, 5, 3, 4]); // two 3-cycles
  const [gone, setGone] = useState([]);
  const [msg, setMsg] = useState("Tap a name to make them drop out on 23 December.");
  const [hl, setHl] = useState([]);
  const pick = (x) => {
    if (gone.includes(x)) return;
    const alive = names.map((_, i) => i).filter((i) => !gone.includes(i));
    if (alive.length <= 3) { setMsg("Three people left. That's the minimum, so start a fresh draw."); return; }
    const g = f.findIndex((to, i) => to === x && !gone.includes(i));
    const fx = f[x];
    const nf = [...f];
    if (fx !== g) {
      nf[g] = fx; nf[x] = null;
      setF(nf); setGone([...gone, x]); setHl([g]);
      setMsg(`${names[x]} is out. ${names[g]} quietly takes over ${names[x]}'s giftee. One person's card changes, nobody else learns anything. (Santa.Dropout.splice_valid)`);
    } else {
      // two-cycle: g would draw themselves → pocket re-draw with one more person
      const others = alive.filter((i) => i !== x && i !== g);
      const h = others[0];
      nf[g] = f[h]; nf[h] = g; nf[x] = null;
      setF(nf); setGone([...gone, x]); setHl([g, h]);
      setMsg(`${names[x]} and ${names[g]} were drawing each other, so a splice would make ${names[g]} draw themselves (Santa.Dropout.splice_twoCycle_fails). Sorted re-draws a pocket of two people instead, and Lean checks the result.`);
    }
  };
  const reset = () => { setF([2, 0, 1, 5, 3, 4]); setGone([]); setHl([]); setMsg("Tap a name to make them drop out on 23 December."); };
  return (
    <div className="card">
      <h4>A friend drops out after the draw</h4>
      <CycleRing names={names} f={f} gone={gone} highlight={hl} onPick={pick} size={400} />
      <p className="hint" style={{ minHeight: 64 }}>{msg}</p>
      <div className="row"><button className="btn small ghost" onClick={reset}>Reset</button>
        <button className="btn small ghost" onClick={() => { reset(); setTimeout(() => setF([1, 0, 3, 2, 5, 4]), 0); }}>Try pairs that swap</button></div>
      <p className="hint" style={{ marginTop: 10 }}>This picture is only for the explainer. In the real app the arrows stay sealed in AWS KMS.</p>
    </div>
  );
}

const LEAN_HTML = `<span class="c">-- proofs/SantaProofs/Draw.lean</span>
<span class="k">structure</span> <span class="t">Valid</span> (forb : Fin n → Fin n → Bool) (f : Fin n → Fin n) : Prop <span class="k">where</span>
  noSelf : ∀ i, f i ≠ i                 <span class="c">-- nobody draws themselves</span>
  noForb : ∀ i, forb i (f i) = false    <span class="c">-- respects family rules</span>
  inj    : ∀ i j, f i = f j → i = j     <span class="c">-- one gift each</span>

<span class="k">theorem</span> <span class="t">check_iff</span> : check forb f = true ↔ Valid forb f

<span class="k">theorem</span> <span class="t">checkHall_sound</span> (h : checkHall forb A = true) :
    ¬ ∃ f, Valid forb f

<span class="c">-- proofs/SantaProofs/Dropout.lean</span>
<span class="k">theorem</span> <span class="t">splice_valid</span> … (hno2 : f x ≠ g) (hallow : forb g (f x) = false) :
    ValidOn (S.erase x) forb (splice f x g)`;
function Code({ html }) { return <pre className="code" dangerouslySetInnerHTML={{ __html: html }} />; }

const CEDAR = `<span class="c">// backend/policies/santa.cedar, enforced by Amazon Verified Permissions</span>
<span class="k">permit</span> (principal, action == Santa::Action::<span class="s">"ReadAssignment"</span>, resource)
<span class="k">when</span>   { resource.giver == principal };

<span class="k">forbid</span> (principal, action == Santa::Action::<span class="s">"ReadAssignment"</span>, resource)
<span class="k">unless</span> { resource.giver == principal };   <span class="c">// organiser included</span>`;

function Arch() {
  const box = (x, y, w, h, t, s, c = "#efe6d2") => (
    <g key={t}>
      <rect x={x} y={y} width={w} height={h} rx="14" fill="none" stroke={c} strokeWidth="1.4" strokeDasharray={c === "#efe6d2" ? "" : "5 5"} />
      <text x={x + 16} y={y + 30} fill={c} style={{ font: "500 16px Inter Variable, sans-serif" }}>{t}</text>
      <text x={x + 16} y={y + 52} fill="#a79f8a" style={{ font: "12px JetBrains Mono, monospace" }}>{s}</text>
    </g>
  );
  const arrow = (x1, y1, x2, y2) => <line key={`${x1}${y1}${x2}${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#a79f8a" strokeWidth="1.2" markerEnd="url(#ah)" />;
  return (
    <svg viewBox="0 0 1080 430" role="img" aria-label="Architecture diagram">
      <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#a79f8a" /></marker></defs>
      {box(20, 40, 200, 74, "Browser", "React · rough.js")}
      {box(20, 170, 200, 74, "Amazon Cognito", "sign-in · JWT")}
      {box(290, 40, 220, 74, "Amazon API Gateway", "HTTP API · JWT auth")}
      {box(290, 170, 220, 74, "AWS Lambda", "api handler (Node 22)")}
      {box(580, 40, 230, 74, "Verified Permissions", "Cedar: who may read")}
      {box(580, 170, 230, 74, "AWS Step Functions", "Express draw workflow")}
      {box(580, 300, 230, 74, "Lean 4 checker", "native binary in Lambda", "#f2a37d")}
      {box(870, 40, 190, 74, "AWS KMS", "seal per giver")}
      {box(870, 170, 190, 74, "Amazon DynamoDB", "groups · sealed boxes")}
      {box(870, 300, 190, 74, "AWS Amplify", "hosting · CDN")}
      {arrow(220, 77, 288, 77)}{arrow(120, 114, 120, 168)}{arrow(400, 114, 400, 168)}{arrow(510, 190, 578, 90)}
      {arrow(510, 207, 578, 207)}{arrow(695, 244, 695, 298)}{arrow(810, 195, 868, 90)}{arrow(810, 207, 868, 207)}
    </svg>
  );
}

export default function Landing() {
  useReveal();
  return (
    <>
      <Nav />
      <Hero />
      <Marquee />
      <Story />

      <section className="sec" id="problem">
        <div className="wrap">
          <div className="sec-head reveal">
            <div className="eyebrow">01 · The problem</div>
            <div><h2>Three ways a Secret Santa goes wrong.</h2>
              <p>The organisers' own idea brief names the hard part: a valid draw when some pairs are off-limits, then a late dropout handled without revealing anything. Here's how often that bites.</p></div>
          </div>
          <div className="stats reveal">
            <div className="stat"><b>63%</b><span>of honest hat draws fail because someone pulls their own name.</span><small>1 − 1/e. Mathlib: numDerangements_tendsto_inv_e</small></div>
            <div className="stat"><b>0</b><span>valid draws for Asha, Bilal and Chitra if Asha and Bilal are a couple. Most apps just spin.</span><small>Hall's marriage theorem</small></div>
            <div className="stat"><b>1</b><span>person's card changes when someone drops out after the draw, if you do it right.</span><small>Santa.Dropout.splice_valid</small></div>
          </div>
          <div style={{ marginTop: 40 }}>
            <div className="chapter reveal">
              <div><div className="num">Problem one</div><h3>Someone always draws their own name.</h3>
                <p>A draw is only valid if nobody gets themselves, which mathematicians call a <i>derangement</i>. As the group grows, the share of shuffles that qualify settles at 1/e, about 36.8%. For eight friends that's 14,833 good draws out of 40,320.</p>
                <p>Sorted keeps shuffling with a cryptographic random number generator until it gets a valid one. That picks uniformly among all valid draws, and it takes about 2.7 tries on average.</p></div>
              <HatWidget />
            </div>
            <div className="chapter reveal">
              <div><div className="num">Problem two</div><h3>The family rules can make it impossible.</h3>
                <p>Couples shouldn't draw each other, and nor should siblings or last year's pair. Add enough rules and no valid draw exists at all. Hall's theorem says exactly when: every group of <i>k</i> people needs at least <i>k</i> people they're allowed to give to.</p>
                <p>When it fails, Sorted doesn't just error out. It names the stuck group, and a Lean proof (<span className="mono">checkHall_sound</span>) guarantees the explanation is right.</p></div>
              <HallWidget />
            </div>
            <div className="chapter reveal">
              <div><div className="num">Problem three</div><h3>Priya drops out on 23 December.</h3>
                <p>Re-drawing tells everyone their gift is void, and throws away what they already bought. Instead, whoever drew the dropout takes over the dropout's giftee. Nobody else's card changes.</p>
                <p>That's safe unless the two were drawing each other. We proved exactly that in Lean, so the app knows when to fall back to a small pocket re-draw.</p></div>
              <SpliceWidget />
            </div>
          </div>
        </div>
      </section>

      <section className="sec" id="proof">
        <div className="wrap">
          <div className="sec-head reveal">
            <div className="eyebrow">02 · The proof</div>
            <div><h2>Lean checks the draw before anyone sees it.</h2>
              <p>The fast code that shuffles is ordinary JavaScript. It doesn't have to be trusted, because every draw it proposes goes through a checker written and proven in Lean 4, compiled to a native binary, and run inside AWS Lambda. If Lean says no, nothing is stored.</p></div>
          </div>
          <div className="cols2 reveal">
            <Code html={LEAN_HTML} />
            <div className="card">
              <img src={E("scroll")} alt="" width="64" />
              <h4 style={{ marginTop: 10 }}>What's proven, in plain words</h4>
              <ul style={{ paddingLeft: 18, color: "var(--ink-2)", fontSize: 15 }}>
                <li>The checker accepts a draw <b>if and only if</b> nobody gets themselves, every family rule holds and everyone gets exactly one gift.</li>
                <li>An "impossible" verdict comes with a certificate that <b>really</b> rules out every draw.</li>
                <li>The dropout splice keeps the draw valid exactly when the pair weren't swapping, and changes one card at most.</li>
              </ul>
              <p className="hint">We also differential-test the JavaScript against the Lean binary. Across 3,000 random groups they agreed every time, and every repaired draw passed. That's the same method AWS uses to keep Cedar's Rust code honest against its Lean model.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" id="private">
        <div className="wrap">
          <div className="sec-head reveal">
            <div className="eyebrow">03 · No peeking</div>
            <div><h2>Even the organiser can't see who drew whom.</h2>
              <p>Every assignment is encrypted with AWS KMS, bound to its giver. Every read goes through Amazon Verified Permissions, which evaluates Cedar policies. Ask for someone else's card and you get the actual decision back.</p></div>
          </div>
          <div className="cols2 reveal">
            <Code html={CEDAR} />
            <div className="deny">
              <div style={{ fontWeight: 700, marginBottom: 8 }}>GET /groups/7f3a/assignment/4 → 403</div>
              {`{
  "error": "Denied by Cedar policy",
  "decision": "DENY",
  "determiningPolicies": ["nobody-else-reads-assignments"]
}`.split("\n").map((l, i) => <div key={i} style={{ whiteSpace: "pre" }}>{l}</div>)}
            </div>
          </div>
          <div className="giants reveal" style={{ marginTop: 40 }}>
            <div className="giant"><img src={E("shield")} alt="" /><b>5,714</b><p>lines of Lean proof behind Cedar, the policy language Verified Permissions runs. AWS checks its 24,915 lines of Rust against the Lean model with millions of random tests every night.</p><a className="hint" href="https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development">AWS Open Source Blog, 2024</a></div>
            <div className="giant"><img src={E("crystal_ball")} alt="" /><b>∀</b><p>Cedar Analysis compiles policies to logic with a compiler written in Lean and proven sound. We use it to compare our policy set against "only the giver may read".</p><a className="hint" href="https://aws.amazon.com/blogs/opensource/introducing-cedar-analysis-open-source-tools-for-verifying-authorization-policies">AWS Open Source Blog, 2025</a></div>
            <div className="giant"><img src={E("locked_with_key")} alt="" /><b>#</b><p>When the draw happens, Sorted publishes a SHA-256 fingerprint of it. The organiser can't quietly re-roll the draw for a better pairing without the fingerprint changing.</p><span className="hint">commit, then reveal on the 25th</span></div>
          </div>
        </div>
      </section>

      <section className="sec" id="aws">
        <div className="wrap">
          <div className="sec-head reveal">
            <div className="eyebrow">04 · Built on AWS</div>
            <div><h2>Lean all the way down.</h2>
              <p>AWS proves Cedar in Lean. We prove the draw in Lean. Cedar's analyser, also proven in Lean, checks our access policy. Everything runs on serverless AWS and costs nothing when nobody's drawing.</p></div>
          </div>
          <div className="arch reveal"><div className="eyebrow" style={{ marginBottom: 18 }}>Architecture</div><Arch /></div>
        </div>
      </section>

      <section className="big-cta">
        <div className="wrap">
          <img src={E("party_popper")} width="96" alt="" />
          <h2>Get the gang back<br />in one bowl.</h2>
          <a className="btn red" href="#/app">Start a draw →</a>
        </div>
      </section>

      <footer>
        <div className="wrap cols">
          <div><a className="logo" href="#"><img src={E("wrapped_gift")} alt="" />Sorted<i>.</i></a>
            <p style={{ maxWidth: 380 }}>Built in four days for AWS Winter Hacks 2026 (WeMakeDevs × AWS Builder Center). The proofs are in <span className="mono">proofs/</span>, the policies in <span className="mono">backend/policies/</span>.</p></div>
          <div><h5>Standing on</h5><ul>
            <li><a href="https://lean-lang.org">Lean 4</a> (Apache-2.0)</li><li><a href="https://www.cedarpolicy.com">Cedar</a> (Apache-2.0)</li>
            <li><a href="https://roughjs.com">rough.js</a> (MIT)</li><li><a href="https://github.com/microsoft/fluentui-emoji">Fluent Emoji 3D</a> (MIT)</li></ul></div>
          <div><h5>Type</h5><ul><li>Instrument Serif (OFL)</li><li>Inter (OFL)</li><li>JetBrains Mono (OFL)</li><li>Caveat (OFL)</li></ul></div>
        </div>
      </footer>
    </>
  );
}
