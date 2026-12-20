import "./landing.css";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import SplitType from "split-type";
import { E, HatWidget, HallWidget, SpliceWidget, Code, LEAN_HTML, CEDAR } from "./Widgets.jsx";
import { JudgeButton } from "./AppShell.jsx";

gsap.registerPlugin(ScrollTrigger);
const REDUCED = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ───────── preloader: count to 100, then lift the curtain ───────── */
function Preloader({ onDone }) {
  const ref = useRef(null), num = useRef(null);
  useEffect(() => {
    const seen = sessionStorage.getItem("sorted.seen");
    const o = { v: 0 };
    const tl = gsap.timeline({ onComplete: () => { sessionStorage.setItem("sorted.seen", "1"); onDone(); } });
    if (REDUCED || seen) { tl.set(ref.current, { display: "none" }); return; }
    tl.to(o, { v: 100, duration: 1.4, ease: "power2.inOut", onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(o.v)).padStart(3, "0"); } })
      .to(".pre-word span", { yPercent: -110, stagger: .04, duration: .5, ease: "power3.in" }, "-=.25")
      .to(ref.current, { clipPath: "inset(0 0 100% 0)", duration: .9, ease: "expo.inOut" }, "-=.1")
      .set(ref.current, { display: "none" });
    return () => tl.kill();
  }, []);
  return (
    <div className="pre" ref={ref} aria-hidden>
      <div className="pre-word">{"Sorted.".split("").map((c, i) => <span key={i}>{c}</span>)}</div>
      <div className="pre-meta"><span>Lean 4 · Cedar · AWS</span><b ref={num}>000</b></div>
    </div>
  );
}

/* ───────── custom cursor (desktop only) ───────── */
function Cursor() {
  const dot = useRef(null), ring = useRef(null), label = useRef(null);
  useEffect(() => {
    if (matchMedia("(pointer: coarse)").matches) return;
    document.documentElement.classList.add("has-cursor");
    const xd = gsap.quickTo(dot.current, "x", { duration: .12 }), yd = gsap.quickTo(dot.current, "y", { duration: .12 });
    const xr = gsap.quickTo(ring.current, "x", { duration: .45, ease: "power3" }), yr = gsap.quickTo(ring.current, "y", { duration: .45, ease: "power3" });
    const move = (e) => { xd(e.clientX); yd(e.clientY); xr(e.clientX); yr(e.clientY); };
    const over = (e) => {
      const t = e.target.closest("a,button,label,[data-cursor]");
      ring.current.classList.toggle("big", !!t);
      label.current.textContent = t?.dataset.cursor || "";
    };
    addEventListener("pointermove", move); addEventListener("pointerover", over);
    return () => { removeEventListener("pointermove", move); removeEventListener("pointerover", over); document.documentElement.classList.remove("has-cursor"); };
  }, []);
  return <><div className="cur-dot" ref={dot} /><div className="cur-ring" ref={ring}><span ref={label} /></div></>;
}

/* ───────── nav ───────── */
function Nav({ lenis }) {
  const [mode, setMode] = useState("top");
  useEffect(() => {
    let last = 0;
    const on = () => { const y = scrollY; setMode(y < 80 ? "top" : y > last ? "hide" : "solid"); last = y; };
    addEventListener("scroll", on, { passive: true }); return () => removeEventListener("scroll", on);
  }, []);
  const go = (id) => (e) => { e.preventDefault(); lenis.current ? lenis.current.scrollTo(id, { offset: -10 }) : document.querySelector(id)?.scrollIntoView(); };
  return (
    <header className={`lnav ${mode}`}>
      <a className="lnav-logo" href="#" onClick={go("body")}><img src={E("wrapped_gift")} alt="" />Sorted<i>.</i></a>
      <nav>
        <a href="#problem" onClick={go("#problem")}><sup>01</sup>Problem</a>
        <a href="#proof" onClick={go("#proof")}><sup>02</sup>Proof</a>
        <a href="#private" onClick={go("#private")}><sup>03</sup>Privacy</a>
        <a href="#aws" onClick={go("#aws")}><sup>04</sup>AWS</a>
      </nav>
      <a className="lnav-cta" href="#/app" data-cursor="Open">Start a draw</a>
    </header>
  );
}

/* ───────── hero: three.js gifts + kinetic type ───────── */
function Hero({ ready }) {
  const canvas = useRef(null), scene = useRef(null), h1 = useRef(null);
  useEffect(() => {
    let alive = true;
    // three.js is split into its own chunk; the page paints before it arrives.
    import("./Gifts.js").then(({ mountGifts }) => { if (alive && canvas.current) scene.current = mountGifts(canvas.current, { reduced: REDUCED }); }).catch(() => {});
    const st = ScrollTrigger.create({ trigger: ".hero2", start: "top top", end: "bottom top", onUpdate: (s) => scene.current?.setScroll(s.progress) });
    return () => { alive = false; st.kill(); scene.current?.destroy(); };
  }, []);
  useEffect(() => {
    if (!ready) return;
    const split = new SplitType(h1.current, { types: "chars,words" });
    const tl = gsap.timeline();
    tl.from(split.chars, { yPercent: 115, rotate: 6, duration: 1.1, stagger: .025, ease: "expo.out" })
      .from(".hero2 .reveal-up", { y: 30, opacity: 0, stagger: .08, duration: .9, ease: "power3.out" }, "-=.8")
      .from(".hero2-canvas", { opacity: 0, duration: 1.6 }, 0);
    gsap.to(h1.current, { yPercent: -18, ease: "none", scrollTrigger: { trigger: ".hero2", start: "top top", end: "bottom top", scrub: true } });
    return () => { tl.kill(); split.revert(); };
  }, [ready]);
  return (
    <section className="hero2">
      <canvas className="hero2-canvas" ref={canvas} aria-hidden />
      <div className="hero2-in">
        <div className="hero2-top reveal-up"><span>Secret Santa for friends who moved cities</span><span>AWS Winter Hacks 2026</span></div>
        <h1 ref={h1} className="hero2-title">Secret Santa,<br /><em>proven.</em></h1>
        <div className="hero2-bottom">
          <p className="reveal-up">Remember the chits in a bowl? Sorted runs the same game for friends in Bengaluru, Delhi and Pune. A Lean&nbsp;4 proof checks every draw, and nobody, not even the organiser, can see who drew whom.</p>
          <div className="hero2-ctas reveal-up">
            <a className="pill-btn light" href="#/app" data-cursor="Go">Start your group's draw</a>
            <JudgeButton className="pill-btn ghost" label="Enter as a judge, no sign-up" />
          </div>
        </div>
        <div className="hero2-scroll reveal-up" aria-hidden><span>Scroll</span><i /></div>
      </div>
    </section>
  );
}

/* ───────── velocity marquee ───────── */
function Marquee({ lenis, items, dark }) {
  const track = useRef(null);
  useEffect(() => {
    const tw = gsap.to(track.current, { xPercent: -50, repeat: -1, duration: 38, ease: "none" });
    let raf;
    const tick = () => { const v = lenis.current?.velocity || 0; tw.timeScale(gsap.utils.clamp(-6, 6, 1 + v / 8)); raf = requestAnimationFrame(tick); };
    if (!REDUCED) raf = requestAnimationFrame(tick); else tw.pause();
    return () => { tw.kill(); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className={`mq ${dark ? "dark" : ""}`} aria-hidden>
      <div className="mq-track" ref={track}>{[...items, ...items].map((t, i) => <span key={i}>{t}<i>✻</i></span>)}</div>
    </div>
  );
}

/* ───────── story: pinned horizontal scroll ───────── */
const CHITS = [["Achu", "Bengaluru", -7], ["Meera", "Delhi", 5], ["Kabir", "Pune", -3], ["Diya", "Kochi", 8], ["Aryan", "Hyderabad", -5], ["Farhan", "Mumbai", 4], ["Anjali", "Chennai", -9]];
function Story() {
  const wrap = useRef(null), track = useRef(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const dist = () => track.current.scrollWidth - innerWidth;
      const tw = gsap.to(track.current, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: wrap.current, pin: true, scrub: 1, end: () => "+=" + dist(), invalidateOnRefresh: true } });
      gsap.utils.toArray(".chit2").forEach((c, i) => gsap.from(c, { y: 160 + i * 30, rotate: (i % 2 ? 25 : -25), opacity: 0, ease: "power2.out", scrollTrigger: { trigger: c, containerAnimation: tw, start: "left 95%", end: "left 55%", scrub: true } }));
      gsap.from(".story-quote q", { opacity: .15, ease: "none", scrollTrigger: { trigger: ".story-quote", containerAnimation: tw, start: "left 80%", end: "center 50%", scrub: true } });
    });
    return () => mm.revert();
  }, []);
  return (
    <section className="story2" ref={wrap}>
      <div className="story2-track" ref={track}>
        <div className="panel p-intro">
          <span className="kicker">Who it's for</span>
          <h2>The class group chat, <em>five Decembers later.</em></h2>
          <p>In Indian colleges the game is simple: names on chits, a bowl, a week of secret gifts, and a reveal at the Christmas party. Then everyone graduates and moves to a different city.</p>
        </div>
        <div className="panel p-chits">
          <img className="bowl2" src={E("card_file_box")} alt="" />
          {CHITS.map(([n, c, r], i) => (
            <div key={n} className="chit2" style={{ "--r": `${r}deg`, left: `${6 + (i % 4) * 22}%`, top: `${i < 4 ? 8 : 52}%` }}><b>{n}</b><span>{c}</span></div>
          ))}
          <p className="hand-note">no bowl any more. somebody has to "just do the draw", so somebody knows everything.</p>
        </div>
        <div className="panel story-quote">
          <q>The main aim of the game is to bond as a class.</q>
          <cite>Staff co-ordinator, Kristu Jayanti College, Deccan Herald, 2012</cite>
        </div>
        <div className="panel p-fall">
          <div className="fall-row"><b>250,000+</b><span>people were matched by RedditGifts before it shut down in 2021.</span></div>
          <div className="fall-row"><b>2024</b><span>Imgur dropped its Secret Santa, citing privacy. <a href="https://www.npr.org/2024/12/23/nx-s1-5235596/reddit-secret-santa-gift-exchange-christmas">NPR</a></span></div>
          <h3>So we rebuilt the bowl.<br /><em>With a proof inside.</em></h3>
        </div>
      </div>
    </section>
  );
}

/* ───────── count-up numbers ───────── */
function Count({ to, suffix = "", decimals = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    const o = { v: 0 }, fmt = (v) => v.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    ref.current.textContent = fmt(REDUCED ? to : 0);
    if (REDUCED) return;
    const st = ScrollTrigger.create({ trigger: ref.current, start: "top 85%", once: true, onEnter: () => gsap.to(o, { v: to, duration: 1.8, ease: "power3.out", onUpdate: () => (ref.current.textContent = fmt(o.v)) }) });
    return () => st.kill();
  }, [to]);
  return <span ref={ref} />;
}

/* ───────── problems: stacked sticky cards ───────── */
const PROBLEMS = [
  { tone: "cran", n: 63, suf: "%", stat: "of honest hat draws fail because someone pulls their own name.", cite: "1 − 1/e · Mathlib numDerangements_tendsto_inv_e",
    h: "Someone always draws their own name.", body: [
      "A draw only works if nobody gets themselves, which mathematicians call a derangement. As the group grows, the share of shuffles that qualify settles at 1/e, about 36.8%. For eight friends that's 14,833 good draws out of 40,320.",
      "Sorted keeps shuffling with a cryptographic random number generator until it gets a valid one. That picks uniformly among all valid draws, in about 2.7 tries on average."], W: HatWidget },
  { tone: "pine", n: 0, suf: "", stat: "valid draws for Asha, Bilal and Chitra if Asha and Bilal are a couple. Most apps just spin.", cite: "Hall's marriage theorem, 1935",
    h: "The family rules can make it impossible.", body: [
      "Couples shouldn't draw each other, and nor should siblings or last year's pair. Add enough rules and no valid draw exists at all. Hall's theorem says exactly when: every group of k people needs at least k people they may give to.",
      "When it fails, Sorted names the stuck group, and a Lean proof (checkHall_sound) guarantees the explanation is right."], W: HallWidget },
  { tone: "paper", n: 1, suf: "", stat: "person's card changes when someone drops out after the draw, if you do it right.", cite: "Santa.Dropout.splice_valid",
    h: "Priya drops out on 23 December.", body: [
      "Re-drawing tells everyone their gift is void and throws away what they bought. Instead, whoever drew the dropout takes over the dropout's giftee. Nobody else's card changes.",
      "That's safe unless the two were drawing each other. We proved exactly that in Lean, so the app knows when to fall back to a small pocket re-draw."], W: SpliceWidget },
];
function Problems() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray(".pcard");
      cards.forEach((c, i) => {
        if (i === cards.length - 1) return;
        gsap.to(c, { scale: .94, filter: "brightness(.82)", ease: "none", scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 8%", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);
  return (
    <section className="problems" id="problem">
      <div className="sec-intro">
        <span className="kicker">01 · The problem</span>
        <h2 className="split-reveal">Three ways a Secret Santa goes wrong.</h2>
        <p>The idea brief names the hard part: a valid draw when some pairs are off-limits, then a late dropout handled without revealing anything. Here's how often that bites. Every widget below runs the real maths.</p>
      </div>
      {PROBLEMS.map(({ tone, n, suf, stat, cite, h, body, W }, i) => (
        <article key={i} className={`pcard t-${tone}`}>
          <div className="pcard-l">
            <span className="kicker">Problem {["one", "two", "three"][i]}</span>
            <div className="pcard-num"><Count to={n} suffix={suf} /></div>
            <p className="pcard-stat">{stat}</p><small>{cite}</small>
            <h3>{h}</h3>{body.map((b, k) => <p key={k}>{b}</p>)}
          </div>
          <div className="pcard-r"><W /></div>
        </article>
      ))}
    </section>
  );
}

/* ───────── proof (dark) ───────── */
function Proof() {
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".proof .code > *, .proof .code", { opacity: 0, y: 20, duration: .8, ease: "power3.out", scrollTrigger: { trigger: ".proof .code", start: "top 80%" } });
      gsap.from(".pipe-step", { opacity: 0, x: -30, stagger: .15, duration: .7, ease: "power3.out", scrollTrigger: { trigger: ".pipe", start: "top 80%" } });
    });
    return () => ctx.revert();
  }, []);
  const steps = [["Sample", "Plain JavaScript shuffles with a CSPRNG. Fast, and untrusted."], ["LeanVerify", "A checker proven in Lean 4 runs as a native binary inside Lambda."], ["Seal", "Only if Lean says yes is anything stored, each card encrypted to its giver."]];
  return (
    <section className="proof dark-sec" id="proof">
      <div className="sec-intro">
        <span className="kicker">02 · The proof</span>
        <h2 className="split-reveal">Lean checks the draw <em>before anyone sees it.</em></h2>
        <p>The code that proposes a draw doesn't have to be trusted. Every proposal goes through a checker written and proven in Lean 4. If Lean says no, nothing is stored.</p>
      </div>
      <div className="proof-grid">
        <Code html={LEAN_HTML} />
        <div>
          <div className="pipe">{steps.map(([k, d], i) => <div className="pipe-step" key={k}><span>{String(i + 1).padStart(2, "0")}</span><b>{k}</b><p>{d}</p></div>)}</div>
          <div className="proof-facts">
            <div><b><Count to={3000} /></b><span>random groups where the JavaScript and the Lean binary agreed, every time</span></div>
            <div><b><Count to={349} /></b><span>impossible groups, each with a certificate Lean accepted</span></div>
            <div><b>iff</b><span>the checker accepts exactly the valid draws: <code>Santa.check_iff</code></span></div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── privacy ───────── */
function Privacy() {
  const [typed, setTyped] = useState("");
  const full = `GET /groups/7f3a/assignment/4\n\nHTTP 403\n{\n  "error": "Denied by Cedar policy",\n  "decision": "DENY",\n  "determiningPolicies": [\n    "nobody-else-reads-assignments"\n  ]\n}`;
  useEffect(() => {
    if (REDUCED) { setTyped(full); return; }
    let i = 0, id;
    const st = ScrollTrigger.create({ trigger: ".term", start: "top 75%", once: true, onEnter: () => { id = setInterval(() => { i += 3; setTyped(full.slice(0, i)); if (i >= full.length) clearInterval(id); }, 18); } });
    return () => { st.kill(); clearInterval(id); };
  }, []);
  return (
    <section className="privacy" id="private">
      <div className="sec-intro">
        <span className="kicker">03 · No peeking</span>
        <h2 className="split-reveal">Even the organiser can't see who drew whom.</h2>
        <p>Every card is encrypted with AWS KMS and bound to its giver. Every read goes through Amazon Verified Permissions, which evaluates Cedar policies. Ask for someone else's card and you get the actual decision back.</p>
      </div>
      <div className="priv-grid">
        <Code html={CEDAR} />
        <pre className="term" data-cursor="403"><span className="term-bar"><i /><i /><i /></span>{typed}<b className="caret">▍</b></pre>
      </div>
      <div className="giants2">
        <div><img src={E("shield")} alt="" /><b><Count to={5714} /></b><p>lines of Lean proof behind Cedar, the language Verified Permissions runs. AWS checks 24,915 lines of Rust against that model with millions of random tests a night.</p><a href="https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development">AWS Open Source Blog, 2024</a></div>
        <div><img src={E("crystal_ball")} alt="" /><b>∀</b><p>Cedar Analysis turns policies into logic with a compiler written in Lean and proven sound. We used it to show our policy set is equivalent to "only the giver may read".</p><a href="https://aws.amazon.com/blogs/opensource/introducing-cedar-analysis-open-source-tools-for-verifying-authorization-policies">AWS Open Source Blog, 2025</a></div>
        <div><img src={E("locked_with_key")} alt="" /><b>#</b><p>Sorted publishes a SHA-256 fingerprint of every draw, so the organiser can't quietly re-roll for a better pairing without it showing.</p><span>commit now, reveal on the 25th</span></div>
      </div>
    </section>
  );
}

/* ───────── AWS architecture, lines draw on scroll ───────── */
const NODES = [
  ["Browser", "React · three.js", 40, 60], ["Amazon Cognito", "sign-in · JWT", 40, 220], ["API Gateway", "HTTP API · JWT", 330, 60], ["AWS Lambda", "Node 22 handlers", 330, 220],
  ["Verified Permissions", "Cedar policies", 620, 60], ["Step Functions", "Express draw flow", 620, 220], ["Lean 4 checker", "native binary in Lambda", 620, 380],
  ["AWS KMS", "seal per giver", 910, 60], ["DynamoDB", "groups · sealed cards", 910, 220], ["AWS Amplify", "hosting · CDN", 910, 380],
];
const EDGES = [[0, 2], [0, 1], [2, 3], [3, 4], [3, 5], [5, 6], [5, 7], [5, 8], [3, 8], [9, 0]];
function Aws() {
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".arch2 path").forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".arch2", start: "top 75%", end: "bottom 60%", scrub: REDUCED ? false : 1 } });
      tl.from(".arch2 .node", { opacity: 0, scale: .9, transformOrigin: "center", stagger: .05 }).to(".arch2 path", { strokeDashoffset: 0, stagger: .05 }, "<.2");
    });
    return () => ctx.revert();
  }, []);
  const c = (i) => [NODES[i][2] + 115, NODES[i][3] + 40];
  return (
    <section className="aws dark-sec" id="aws">
      <div className="sec-intro">
        <span className="kicker">04 · Built on AWS</span>
        <h2 className="split-reveal">Lean <em>all the way down.</em></h2>
        <p>AWS proves Cedar in Lean. We prove the draw in Lean. Cedar's analyser, also proven in Lean, checks our access policy. Ten AWS services, all serverless, costing nothing when nobody's drawing.</p>
      </div>
      <svg className="arch2" viewBox="0 0 1180 480" role="img" aria-label="Architecture: browser, Cognito, API Gateway, Lambda, Verified Permissions, Step Functions, Lean checker, KMS, DynamoDB, Amplify">
        {EDGES.map(([a, b], k) => { const [x1, y1] = c(a), [x2, y2] = c(b); const mx = (x1 + x2) / 2; return <path key={k} d={`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`} />; })}
        {NODES.map(([t, s, x, y], i) => (
          <g key={t} className={`node ${i === 6 ? "hot" : ""}`}><rect x={x} y={y} width="230" height="80" rx="16" /><text x={x + 20} y={y + 34} className="nt">{t}</text><text x={x + 20} y={y + 58} className="ns">{s}</text></g>
        ))}
      </svg>
    </section>
  );
}

/* ───────── finale ───────── */
function Finale() {
  return (
    <footer className="finale">
      <div className="finale-cta">
        <img src={E("party_popper")} alt="" />
        <h2>Get the gang back <em>in one bowl.</em></h2>
        <div className="hero2-ctas"><a className="pill-btn light" href="#/app" data-cursor="Go">Start a draw</a><JudgeButton className="pill-btn ghost" label="Enter as a judge" /></div>
      </div>
      <div className="credits">
        <div><h5>Project</h5><p>Built for AWS Winter Hacks 2026 (WeMakeDevs × AWS Builder Center). Proofs in <code>proofs/</code>, policies in <code>backend/policies/</code>.</p></div>
        <div><h5>Standing on</h5><ul>
          <li><a href="https://lean-lang.org">Lean 4</a> · Apache-2.0</li><li><a href="https://www.cedarpolicy.com">Cedar</a> · Apache-2.0</li>
          <li><a href="https://threejs.org">three.js</a> · MIT</li><li><a href="https://gsap.com">GSAP + ScrollTrigger</a> · GSAP standard licence</li>
          <li><a href="https://github.com/darkroomengineering/lenis">Lenis</a> · MIT</li><li><a href="https://github.com/lukePeavey/SplitType">SplitType</a> · MIT</li>
          <li><a href="https://roughjs.com">rough.js</a> · MIT</li><li><a href="https://github.com/microsoft/fluentui-emoji">Fluent Emoji 3D</a> · MIT</li></ul></div>
        <div><h5>Type</h5><ul><li>Instrument Serif · OFL</li><li>Inter · OFL</li><li>JetBrains Mono · OFL</li><li>Caveat · OFL</li></ul></div>
      </div>
      <div className="wordmark" aria-hidden>Sorted<i>.</i></div>
    </footer>
  );
}

export default function Landing() {
  const lenis = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    document.body.classList.add("landing");
    if (!REDUCED) {
      const l = new Lenis({ lerp: .09 });
      lenis.current = l;
      l.on("scroll", ScrollTrigger.update);
      const raf = (t) => l.raf(t * 1000);
      gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0);
      return () => { gsap.ticker.remove(raf); l.destroy(); lenis.current = null; document.body.classList.remove("landing"); };
    }
    return () => document.body.classList.remove("landing");
  }, []);
  useEffect(() => {
    if (!ready) return;
    const splits = [];
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".split-reveal").forEach((el) => {
        const s = new SplitType(el, { types: "lines,words" }); splits.push(s);
        gsap.from(s.words, { yPercent: 110, opacity: 0, duration: 1, stagger: .03, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" } });
      });
      gsap.utils.toArray(".sec-intro p, .sec-intro .kicker").forEach((el) => gsap.from(el, { y: 24, opacity: 0, duration: .9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" } }));
      gsap.utils.toArray(".giants2 > div, .credits > div").forEach((el, i) => gsap.from(el, { y: 50, opacity: 0, duration: .9, delay: (i % 3) * .08, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" } }));
      gsap.from(".wordmark", { yPercent: 40, ease: "none", scrollTrigger: { trigger: ".finale", start: "top bottom", end: "bottom bottom", scrub: true } });
    });
    ScrollTrigger.refresh();
    return () => { ctx.revert(); splits.forEach((s) => s.revert()); };
  }, [ready]);
  const items = ["theorem Santa.check_iff", "theorem Santa.checkHall_sound", "theorem Santa.Dropout.splice_valid", "3,000 random groups agree", "forbid unless resource.giver == principal", "KMS context = giver", "SHA-256 commitment"];
  return (
    <div className="L">
      <Preloader onDone={() => setReady(true)} />
      <Cursor />
      <Nav lenis={lenis} />
      <Hero ready={ready} />
      <Marquee lenis={lenis} items={items} />
      <Story />
      <Problems />
      <Proof />
      <Privacy />
      <Aws />
      <Finale />
    </div>
  );
}
