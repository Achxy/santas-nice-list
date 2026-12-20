import { DrawWorkflow, LeanMark } from "./DrawWorkflow.jsx";
import achuPhoto from "../../docs/img/team/achyuth.jpg";
import aryanPhoto from "../../docs/img/team/aryan.webp";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring } from "motion/react";
import {
  Banner, BannerContent, Button, Card, Display1, Display3, Divider, FlexLayout, GridLayout, H2, H3, Link, StackLayout,
  Tabs, TabBar, TabList, Tab, TabTrigger, TabPanel, Table, THead, TBody, TR, TH, TD, Tag, Text, ToggleButton,
} from "@salt-ds/core";
import { ArrowRightIcon, DarkIcon, LightIcon, LockedIcon } from "@salt-ds/icons";
import { E, Code, HatWidget, HallWidget, SpliceWidget, LEAN, CEDAR, DENY } from "./Widgets.jsx";
import { JudgeButton } from "./Judge.jsx";
import { useMode } from "./main.jsx";
import LiquidGlass from "liquid-glass-react";
import { Brand } from "./Brand.jsx";
import { ResearchShelf } from "./Research.jsx";
import PreviewDecor from "./PreviewDecor.jsx";

// Reveal on scroll by opacity only, so text never moves from where it will sit.
const up = { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.45, ease: "easeOut" } };
const scrollTo = (id) => (e) => {
  const target = document.getElementById(id);
  if (!target) return; // From the technical page, follow the link to the landing route.
  e.preventDefault();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
};

/* Scroll-linked effects: they track the scrollbar in both directions and never pin or take over scrolling. */
function useProgress(offset = ["start end", "end start"]) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return [ref, scrollYProgress];
}
function Word({ p, range, children }) {
  const o = useTransform(p, range, [0.18, 1]);
  const y = useTransform(p, range, [8, 0]);
  return <motion.span style={{ opacity: o, y, display: "inline-block" }}>{children}&nbsp;</motion.span>;
}
export function ScrollWords({ text, className, as = "h2" }) {
  const [ref, p] = useProgress(["start 0.92", "start 0.4"]);
  const words = text.split(" ");
  const Tag = motion[as];
  return <Tag ref={ref} className={`scrollwords ${className || ""}`}>{words.map((w, i) => <Word key={i} p={p} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>)}</Tag>;
}
function Band({ items, tone = "red", reverse }) {
  const [ref, p] = useProgress();
  const x = useTransform(p, [0, 1], reverse ? ["-28%", "0%"] : ["0%", "-28%"]);
  return (
    <div ref={ref} className={`band-mq ${tone}`} aria-hidden>
      <motion.div className="band-track" style={{ x }}>{[...items, ...items, ...items].map((t, i) => <span key={i}>{t}<i>✻</i></span>)}</motion.div>
    </div>
  );
}
export function Snow({ n = 36 }) {
  return <div className="snow" aria-hidden>{Array.from({ length: n }, (_, i) => <i key={i} style={{ left: `${(i * 97) % 100}%`, animationDelay: `${-(i * 1.7) % 14}s`, animationDuration: `${10 + (i % 7) * 2}s`, width: 3 + (i % 4) * 2, height: 3 + (i % 4) * 2, opacity: 0.35 + (i % 5) * 0.12 }} />)}</div>;
}

export function ModeToggle() {
  const [mode, setMode] = useMode();
  return (
    <Button appearance="transparent" className="mode-btn" aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setMode(mode === "dark" ? "light" : "dark")}>
      {mode === "dark" ? <LightIcon aria-hidden /> : <DarkIcon aria-hidden />}
    </Button>
  );
}

export function Header() {
  const [top, setTop] = useState(true);
  useEffect(() => { const on = () => setTop(!location.hash.startsWith("#/tech") && scrollY < innerHeight * 0.8); on(); addEventListener("scroll", on, { passive: true }); return () => removeEventListener("scroll", on); }, []);
  // Liquid glass by liquid-glass-react (MIT). It centres itself on top/left, so we pin its centre 40px from the top.
  return (
    <LiquidGlass className={`glassnav ${top ? "on-red" : ""}`} cornerRadius={999} padding="0" displacementScale={56} blurAmount={0.08} saturation={115} aberrationIntensity={1.6} elasticity={0.12} overLight={!top} style={{ position: "fixed", top: "42px", left: "50%", zIndex: 40 }}>
      <div className="glassnav-in">
        <Brand />
        <nav className="topnav">
          <a href="#s-problem" onClick={scrollTo("s-problem")}>The problem</a>
          <a href="#s-research" onClick={scrollTo("s-research")}>Research</a>
          <a href="#s-proof" onClick={scrollTo("s-proof")}>The proof</a>
          <a href="#s-private" onClick={scrollTo("s-private")}>Privacy</a>
          <a href="#s-aws" onClick={scrollTo("s-aws")}>AWS</a>
          <a href="#/tech" className={location.hash.startsWith("#/tech") ? "on" : ""}>Technical breakdown</a>
        </nav>
        <FlexLayout gap={1} align="center">
          <ModeToggle />
          <JudgeButton label="Test as a Judge" compact />
        </FlexLayout>
      </div>
    </LiquidGlass>
  );
}

const PEOPLE = [
  ["Achu", "Bengaluru", achuPhoto],
  ["Meera", "Delhi", "/assets/friends/meera.webp"],
  ["Aryan", "Hyderabad", aryanPhoto],
  ["Diya", "Kochi", "/assets/friends/diya.webp"],
  ["Rohan", "Kolkata", "/assets/friends/rohan.webp"],
];
function HeroPreview() {
  const [ref, p] = useProgress(["start start", "end start"]);
  const yCard = useTransform(p, [0, 1], [0, -60]);
  return (
    <motion.div ref={ref} className="preview" style={{ y: yCard }}>
      <PreviewDecor />
      <motion.div {...up} transition={{ ...up.transition, delay: 0.1 }}>
        <Card className="pv-card" elevation="raised">
          <StackLayout gap={2}>
            <FlexLayout justify="space-between" align="center" wrap>
              <StackLayout gap={0}><Text styleAs="label" color="secondary">Group</Text><Text styleAs="h4">Class of '22 Secret Santa</Text></StackLayout>
              <LeanMark />
            </FlexLayout>
            <FlexLayout gap={1} wrap>{PEOPLE.map(([n, c, photo]) => (
              <FlexLayout key={n} gap={1} align="center" className="pv-person"><img loading="lazy" src={photo} alt="" /><StackLayout gap={0}><Text>{n}</Text><Text styleAs="label" color="secondary">{c}</Text></StackLayout></FlexLayout>
            ))}</FlexLayout>
            <Divider variant="tertiary" />
            <DrawWorkflow />
          </StackLayout>
        </Card>
      </motion.div>
      <motion.div className="pv-deny" {...up} transition={{ ...up.transition, delay: 0.35 }}>
        <Banner status="error"><BannerContent><Text><strong>Organiser tried to peek.</strong> 403, denied by Cedar policy <code>nobody-else-reads-assignments</code>.</Text></BannerContent></Banner>
      </motion.div>
      <div className="peek-caption">
        <img className="shy-deer" loading="lazy" src="/assets/santa/shy-deer.svg" alt="A bashful reindeer covers its eyes with both hooves" />
        <svg viewBox="0 0 90 64" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M85 48C59 66 27 54 42 39C56 24 64 56 34 45Q16 39 7 12" strokeDasharray="1 7"/>
          <path d="M4 25L6 9L20 17"/>
        </svg>
        <div><strong>Nice try, sneaky antlers!</strong>
          <p>Even the organiser gets just their own card. Ask for anyone else’s and Cedar says “Ho ho NO!”</p>
        </div>
      </div>
    </motion.div>
  );
}

const DECK = [["Meera", "Delhi"], ["Kabir", "Pune"], ["Diya", "Kochi"], ["Achu", "Bengaluru"], ["Rohan", "Kolkata"], ["Anjali", "Chennai"], ["Farhan", "Mumbai"]];
function Deck() {
  const deck = useRef(null);
  const [{ order, flying }, setDeck] = useState(() => ({ order: DECK.map((_, i) => i), flying: null }));
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let timer, visible = false, lastDestination = -1;
    function deal() {
      // Only pick slots visible in the centred fan, even on a narrow phone.
      const row = deck.current;
      const centre = (DECK.length - 1) / 2;
      const radius = Math.floor((row.clientWidth / row.firstElementChild.offsetWidth - 1) / 2);
      const slots = DECK.map((_, i) => i).filter((i) => Math.abs(i - centre) <= Math.max(1, radius));
      const pick = (choices) => choices[Math.floor(Math.random() * choices.length)];
      const from = pick(slots.filter((slot) => slot !== lastDestination));
      const to = pick(slots.filter((slot) => slot !== from));
      lastDestination = to;
      setDeck((previous) => {
        const order = [...previous.order];
        const [flying] = order.splice(from, 1);
        order.splice(to, 0, flying);
        return { order, flying };
      });
    }
    function sync() {
      clearInterval(timer);
      if (visible && !document.hidden && !reduced.matches) timer = setInterval(deal, 2900);
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(deck.current);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return (
    <div className="deck-wrap">
      <p className="deck-caption">Every draw is checked by a Lean&nbsp;4 proof, then each card is sealed to its giver with AWS&nbsp;KMS.</p>
      <div ref={deck} className="deck" aria-label="Seven sealed name chits">
        {order.map((id, slot) => {
          const [name, city] = DECK[id];
          return (
            <motion.div key={name} className={id === flying ? "chit-slide flying" : "chit-slide"} layout="position"
              transition={{ layout: { delay: .28, duration: id === flying ? 1.04 : .78, ease: [.42, 0, .24, 1] } }}>
              <div className="chit-slot" style={{ "--r": `${(slot - 3) * 3.2}deg` }}>
                <div className="chit-paper">
                  <div className="chit-fold" />
                  <div className="chit-hand">{name}</div>
                  <div className="chit-meta"><span>{city}</span><span>No. {String(id + 1).padStart(2, "0")}</span></div>
                  <div className="chit-stamp">Sealed</div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function Hero() {
  const [ref, p] = useProgress(["start start", "end start"]);
  const yTitle = useTransform(p, [0, 1], [0, -120]);
  const yDeck = useTransform(p, [0, 1], [0, 80]);
  return (
    <section ref={ref} className="hero-red">
      <Snow n={44} />
      <div className="wrap hero-red-in">
        <motion.h1 className="mega" style={{ y: yTitle }}>
          {["Secret", "Santa,"].map((w) => <span key={w} className="mega-w">{w}</span>)}
          <br />
          <span className="mega-w gold">proven.</span>
        </motion.h1>
        <motion.div className="hero-red-row">
          <p>Remember the chits in a bowl? Sorted runs the same game for friends who've moved to different cities. A Lean&nbsp;4 proof checks every draw, and nobody, not even the organiser, can see who drew whom.</p>
          <StackLayout gap={1} align="start" className="hero-red-ctas">
            <JudgeButton label="Enter as a judge, no sign-up" />
            <Button appearance="bordered" onClick={() => (location.hash = "#/app/new")}>Start your own group <ArrowRightIcon aria-hidden /></Button>
          </StackLayout>
        </motion.div>
      </div>
      <motion.div style={{ y: yDeck }}><Deck /></motion.div>
    </section>
  );
}

function Peek() {
  return (
    <section className="sec">
      <div className="wrap hero-grid">
        <motion.div {...up}><StackLayout gap={2}>
          <Text styleAs="label" color="secondary">What happens when you press draw</Text>
          <ScrollWords className="sec-title" text="Four steps on AWS, and nobody sees the pairs." />
          <Text color="secondary">The draw is an AWS Step Functions workflow. It checks a draw is possible, shuffles with a secure random generator, asks the Lean-verified checker, then seals every card to its giver with AWS KMS. When the organiser asks for someone else's card, Amazon Verified Permissions says no.</Text>
        </StackLayout></motion.div>
        <HeroPreview />
      </div>
    </section>
  );
}

const CHITS = [
  ["Achu", "Bengaluru", "filter coffee beans", "wrapped_gift", "cream", -4],
  ["Meera", "Delhi", "a block-print scarf", "scarf", "kraft", 3],
  ["Kabir", "Pune", "mechanical keycaps", "bell", "pine", -2],
  ["Diya", "Kochi", "banana chips, lots", "christmas_tree", "cream", 5],
  ["Aryan", "Hyderabad", "a film camera roll", "snowman", "red", -3],
  ["Farhan", "Mumbai", "vinyl, anything Rafi", "candle", "kraft", 2],
  ["Anjali", "Chennai", "jasmine tea", "hot_beverage", "cream", -5],
  ["Rohan", "Kolkata", "a nice notebook", "ribbon", "pine", 4],
];
// A hand-filled gift tag: twine, punched eyelet, washi tape, a postage stamp with the city, and handwriting.
export function TagTwine() {
  return <svg className="gtag-twine" viewBox="0 0 60 40" aria-hidden><path d="M58 20c-14-2-20-14-34-12S4 22 2 34" /><path d="M58 20c-12 4-18 16-30 14S10 24 4 6" /></svg>;
}

function GiftTag({ t: [name, city, wish, emoji, paper, r] }) {
  return (
    <div className={`gtag-wrap ${paper}`} style={{ rotate: `${r}deg` }}>
      <TagTwine />
      <span className="gtag-tape" />
      <div className="gtag">
        <span className="gtag-eyelet" />
        <div className="gtag-body">
          <span className="gtag-lbl">To</span>
          <span className="gtag-name">{name}</span>
          <span className="gtag-lbl">Wishes for</span>
          <span className="gtag-wish">{wish}</span>
        </div>
        <div className="gtag-stamp"><div className="gtag-stamp-in"><img src={E(emoji)} alt="" width="44" height="44" loading="lazy" decoding="async" /><span>{city}</span></div></div>
        <span className="gtag-from">from your Secret Santa</span>
      </div>
    </div>
  );
}
function ChitDrift() {
  const [ref, p] = useProgress();
  const x1 = useTransform(p, [0, 1], ["4%", "-22%"]);
  const x2 = useTransform(p, [0, 1], ["-24%", "2%"]);
  const row = (k) => [...CHITS, ...CHITS].slice(k, k + 9).map((t, i) => <GiftTag key={i} t={t} />);
  return (
    <div ref={ref} className="chit-drift" aria-hidden>
      <motion.div className="chit-row" style={{ x: x1 }}>{row(0)}</motion.div>
      <motion.div className="chit-row" style={{ x: x2 }}>{row(3)}</motion.div>
    </div>
  );
}
function Story() {
  return (
    <section className="band story-band">
      <div className="wrap story-grid">
        <motion.div {...up}>
          <StackLayout gap={2}>
            <Text styleAs="label" color="secondary">Who it's for</Text>
            <ScrollWords className="sec-title" text="The class group chat, five Decembers later." />
            <Text>In Indian colleges the game is simple: names on chits, a bowl, a week of secret gifts, and a reveal at the Christmas party. Then everyone graduates and moves away. There's no bowl any more, so somebody has to "just do the draw", which means somebody knows everything.</Text>
            <Text>Big platforms have struggled with this too. RedditGifts, which once matched more than 250,000 people, shut down in 2021, and Imgur dropped its Secret Santa in 2024, citing privacy (<Link href="https://www.npr.org/2024/12/23/nx-s1-5235596/reddit-secret-santa-gift-exchange-christmas">NPR</Link>).</Text>
          </StackLayout>
        </motion.div>
        <motion.div {...up} transition={{ ...up.transition, delay: 0.1 }}>
          <Card className="quote-card">
            <img src={E("love_letter")} alt="" width="72" />
            <Display3 as="blockquote" className="quote">"The main aim of the game is to bond as a class."</Display3>
            <Text styleAs="label" color="secondary">Staff co-ordinator, Kristu Jayanti College, Deccan Herald, 2012</Text>
          </Card>
        </motion.div>
      </div>
      <ChitDrift />
    </section>
  );
}

const PROBLEMS = [
  { id: "self", tab: "Someone draws themselves", h: "Most honest hat draws fail.", W: HatWidget, body: [
    "A draw only works if nobody gets their own name, which mathematicians call a derangement. As the group grows, the share of shuffles that qualify settles at 1/e, about 36.8%, so about 63% of honest draws are void. For eight friends that's 14,833 good draws out of 40,320.",
    "Sorted keeps shuffling with a cryptographic random number generator until it gets a valid draw. That picks uniformly among all valid draws, in about 2.7 tries on average."] },
  { id: "rules", tab: "Family rules", h: "The rules can make it impossible.", W: HallWidget, body: [
    "Couples shouldn't draw each other, and nor should siblings or last year's pair. Add enough rules and no valid draw exists at all. Hall's marriage theorem says exactly when: every group of k people needs at least k people they're allowed to give to.",
    "When that fails, Sorted names the stuck group, and a Lean proof (checkHall_sound) guarantees the explanation is right."] },
  { id: "drop", tab: "A late dropout", h: "Kabir drops out on 23 December.", W: SpliceWidget, body: [
    "Achu was buying for Kabir, and Kabir was buying for Meera. If Achu can give to Meera, only Achu needs a new card. Everyone else can keep the gifts they’ve bought.",
    "What if the two friends drew each other, or a family rule blocks the new pair? Sorted looks for a small group to redraw. Lean checks the result."] },
];
const problemIcons = { self: "love_letter", rules: "busts_in_silhouette", drop: "spiral_calendar" };
const compactLabels = { self: "Own name", rules: "Family rules", drop: "Late dropout" };

function ProblemArt({ id }) {
  const route = (path, tip) => (
    <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} strokeDasharray="1 7" /><path d={tip} />
    </g>
  );
  const slip = (name, x, y, angle) => (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect className="problem-slip" width="110" height="47" x="-55" y="-24" rx="3" />
      <path d="M-43 -24v47" stroke="#ebaca4" />
      <path d="M-55 10H55" stroke="#c2d5e4" />
      <text x="4" y="6">{name}</text>
    </g>
  );
  const photo = (src, name, x, y) => (
    <g transform={`translate(${x} ${y})`}>
      <circle r="43" fill="#fff8e8" stroke="#dabc85" />
      <clipPath id={`chit-${id}-${name}`}><circle r="39" /></clipPath>
      <image x="-39" y="-39" width="78" height="78" href={src} preserveAspectRatio="xMidYMid slice" clipPath={`url(#chit-${id}-${name})`} />
      <text y="71">{name}</text>
    </g>
  );
  const captions = {
    self: "Meera opens her chit and sees her own name.",
    rules: "With all three rules, Asha and Bilal can each give only to Chitra.",
    drop: "When Kabir leaves, Achu gives straight to Meera.",
  };
  return (
    <svg className="problem-art" role="img" aria-label={captions[id]} viewBox="0 0 422 162">
      {id === "self" ? <>
        {photo("/assets/friends/meera.webp", "Meera", 64, 70)}
        {route("M121 72C163 87 199 49 174 45S167 94 220 70", "M207 67L222 69L215 82")}
        <image className="problem-prop" href={E("love_letter")} x="222" y="35" width="117" height="117" />
        {slip("Meera", 330, 50, 7)}
        <g transform="translate(358 99) rotate(-11)" className="problem-void">
          <rect x="-42" y="-16" width="84" height="32" rx="4" fill="#fff7e9" stroke="currentColor" strokeWidth="3" />
          <text y="6">VOID</text>
        </g>
      </> : id === "rules" ? <>
        {slip("Asha", 72, 43, -5)}
        {slip("Bilal", 72, 118, 4)}
        {route("M140 37Q208 29 250 66", "M238 65L252 67L249 54")}
        {route("M140 121Q208 137 250 97", "M238 98L252 96L249 109")}
        <image className="problem-prop" href={E("wrapped_gift")} x="273" y="0" width="106" height="106" />
        {slip("Chitra", 329, 117, -4)}
      </> : <>
        {photo(achuPhoto, "Achu", 59, 75)}
        {photo("/assets/friends/meera.webp", "Meera", 362, 75)}
        {route("M105 55Q201 -24 310 53", "M294 55L312 55L306 39")}
        {slip("Kabir", 208, 102, -5)}
        <path d="M156 118L257 85" stroke="#c62d2b" strokeWidth="4" strokeLinecap="round" />
        <image className="problem-prop" href={E("airplane")} x="221" y="34" width="63" height="63" />
      </>}
    </svg>
  );
}
function Problems() {
  const [tab, setTab] = useState("self");
  return (
    <section className="sec" id="s-problem">
      <div className="wrap">
        <motion.div {...up}><StackLayout gap={1} className="sec-head">
          <Text styleAs="label" color="secondary">The problem</Text>
          <ScrollWords className="sec-title" text="Three ways a Secret Santa goes wrong." />
          <Text color="secondary">The organisers' brief names the hard part: a valid draw when some pairs are off-limits, then a late dropout handled without revealing anything. Each tab runs the real maths.</Text>
        </StackLayout></motion.div>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <TabBar divider><TabList appearance="transparent" aria-label="Problems">
            {PROBLEMS.map((p) => (
              <Tab key={p.id} value={p.id} className="problem-tab">
                <TabTrigger>
                  <img className="problem-icon" src={E(problemIcons[p.id])} alt="" />
                  <span className="problem-label">{p.tab}</span>
                  <span className="problem-compact">{compactLabels[p.id]}</span>
                </TabTrigger>
              </Tab>
            ))}
          </TabList></TabBar>
          {PROBLEMS.map(({ id, h, body, W }) => (
            <TabPanel key={id} value={id}>
              <div className="problem-grid">
                <StackLayout gap={2}><H3>{h}</H3><ProblemArt id={id} />{body.map((b, i) => <Text key={i}>{b}</Text>)}</StackLayout>
                <W guided />
              </div>
            </TabPanel>
          ))}
        </Tabs>
      </div>
    </section>
  );
}

const THEOREMS = [
  ["Santa.check_iff", "The checker accepts a draw exactly when nobody gets themselves, every family rule holds and everyone gets one gift.", "Draw.lean"],
  ["Santa.checkHall_sound", "An \"impossible\" verdict comes with a certificate that really rules out every draw.", "Draw.lean"],
  ["Santa.Dropout.splice_valid", "The dropout splice keeps the draw valid when the pair weren't swapping, and changes one card.", "Dropout.lean"],
  ["Santa.Dropout.splice_twoCycle_fails", "If they were swapping, the splice would make someone draw themselves, so the app re-draws a small pocket.", "Dropout.lean"],
];
function Proof() {
  return (
    <section className="sec band" id="s-proof">
      <div className="wrap">
        <motion.div {...up}><StackLayout gap={1} className="sec-head">
          <Text styleAs="label" color="secondary">The proof</Text>
          <ScrollWords className="sec-title" text="Lean checks the draw before anyone sees it." />
          <Text color="secondary">The code that proposes a draw is ordinary JavaScript and doesn't have to be trusted. Every proposal goes through a checker written and proven in Lean&nbsp;4, compiled to a native binary and run inside AWS Lambda. If Lean says no, nothing is stored. Across 3,000 random groups, the JavaScript and the Lean binary agreed every time.</Text>
        </StackLayout></motion.div>
        <div className="two">
          <motion.div {...up}><Code code={LEAN} lang="lean4" title="proofs/SantaProofs" /></motion.div>
          <motion.div {...up} transition={{ ...up.transition, delay: 0.1 }}>
            <Card className="table-card">
              <Table>
                <THead><TR><TH>Theorem</TH><TH>What it guarantees</TH></TR></THead>
                <TBody>{THEOREMS.map(([t, d, f]) => <TR key={t}><TD><code className="thm">{t}</code><br /><Text styleAs="label" color="secondary">{f}</Text></TD><TD>{d}</TD></TR>)}</TBody>
              </Table>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Privacy() {
  return (
    <section className="sec" id="s-private">
      <div className="wrap">
        <motion.div {...up}><StackLayout gap={1} className="sec-head">
          <Text styleAs="label" color="secondary">No peeking</Text>
          <ScrollWords className="sec-title" text="Even the organiser can't see who drew whom." />
          <Text color="secondary">Every card is encrypted with AWS KMS, bound to its giver. Every read goes through Amazon Verified Permissions, which evaluates these Cedar policies. Ask for someone else's card and you get the actual decision back.</Text>
        </StackLayout></motion.div>
        <div className="two">
          <motion.div {...up}><Code code={CEDAR} lang="cedar" title="backend/policies/santa.cedar" /></motion.div>
          <motion.div {...up} transition={{ ...up.transition, delay: 0.1 }}>
            <StackLayout gap={2}>
              <Banner status="error"><BannerContent><Text><LockedIcon aria-hidden /> <code>GET /groups/7f3a/assignment/4</code> returned <strong>403</strong></Text></BannerContent></Banner>
              <Code code={DENY} lang="json" title="Response" />
            </StackLayout>
          </motion.div>
        </div>
        <GridLayout columns={{ xs: 1, md: 3 }} gap={3} className="giants">
          {[
            ["shield", "Cedar is proven in Lean", "Verified Permissions runs Cedar, whose semantics AWS models and proves in Lean, then checks its Rust implementation against that model with millions of random tests a night.", "AWS Open Source Blog, 2024", "https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development"],
            ["crystal_ball", "We proved our policy too", "Cedar Analysis turns policies into logic with a compiler written in Lean. It shows our policy set means exactly \"only the giver may read\", and catches a buggy version instantly.", "AWS Open Source Blog, 2025", "https://aws.amazon.com/blogs/opensource/introducing-cedar-analysis-open-source-tools-for-verifying-authorization-policies"],
            ["locked_with_key", "You can spot a re-draw", "Save the draw’s SHA-256 fingerprint. If the organiser runs the draw again, the new fingerprint will be different.", "Try the draw fingerprint demo", "#/tech/commit"],
          ].map(([img, h, d, src, href]) => (
            <motion.div key={h} {...up}><Card className="giant">
              <StackLayout gap={1}><img src={E(img)} alt="" width="56" /><Text styleAs="h4">{h}</Text><Text color="secondary">{d}</Text>{href && <Link href={href} color="secondary">{src}</Link>}</StackLayout>
            </Card></motion.div>
          ))}
        </GridLayout>
      </div>
    </section>
  );
}

const SERVICES = [
  ["AmazonCognito", "Amazon Cognito", "Sign-in and judge accounts"],
  ["AmazonAPIGateway", "Amazon API Gateway", "HTTP API with a Cognito JWT authorizer"],
  ["AWSLambda", "AWS Lambda", "API handlers, and the Lean binary that checks each draw"],
  ["AWSStepFunctions", "AWS Step Functions", "Express workflow: feasible, sample, verify, seal"],
  ["AmazonVerifiedPermissions", "Amazon Verified Permissions", "Cedar decides who may read each card"],
  ["AWSKeyManagementService", "AWS KMS", "Each card is encrypted with its giver as context"],
  ["AmazonDynamoDB", "Amazon DynamoDB", "Groups, members and sealed cards in one table"],
  ["AWSAmplify", "AWS Amplify Hosting", "This site, on a global CDN"],
  ["AWSCloudFormation", "AWS SAM and CloudFormation", "The whole stack as one template"],
  ["AmazonSimpleStorageService", "Amazon S3", "Deployment artifacts"],
];
function Aws() {
  return (
    <section className="sec band" id="s-aws">
      <div className="wrap">
        <motion.div {...up}><StackLayout gap={1} className="sec-head">
          <Text styleAs="label" color="secondary">Built on AWS</Text>
          <ScrollWords className="sec-title" text="Lean all the way down." />
          <Text color="secondary">AWS proves Cedar in Lean. We prove the draw in Lean. Cedar's analyser, also written in Lean, checks our access policy. Everything is serverless and costs nothing when nobody's drawing.</Text>
        </StackLayout></motion.div>
        <GridLayout columns={{ xs: 1, sm: 2, lg: 5 }} gap={2}>
          {SERVICES.map(([icon, name, what], i) => (
            <motion.div key={name} {...up} transition={{ ...up.transition, delay: (i % 5) * 0.05 }}>
              <Card className="svc" hoverable>
                <StackLayout gap={1}><img src={`/assets/aws/${icon}.svg`} alt="" width="40" height="40" /><Text styleAs="h4">{name}</Text><Text color="secondary">{what}</Text></StackLayout>
              </Card>
            </motion.div>
          ))}
        </GridLayout>
      </div>
    </section>
  );
}

export function Footer() {
  const [ref, p] = useProgress(["start end", "end end"]);
  const y = useTransform(p, [0, 1], ["45%", "0%"]);
  const yPop = useTransform(p, [0, 1], [80, 0]), rPop = useTransform(p, [0, 1], [-30, 0]);
  return (
    <footer ref={ref} className="finale">
      <div className="wrap">
        <div className="finale-cta">
          <motion.img src={E("party_popper")} alt="" width="104" style={{ y: yPop, rotate: rPop }} />
          <h2>Get the gang back <em>in one bowl.</em></h2>
          <FlexLayout gap={1} wrap justify="center" className="finale-btns"><JudgeButton /><Button appearance="bordered" onClick={() => (location.hash = "#/app/new")}>Start your own group</Button></FlexLayout>
        </div>
        <div className="finale-credits">
          <div><h5>Sorted</h5><p>Built for AWS Winter Hacks 2026 (WeMakeDevs × AWS Builder Center). Proofs live in <code>proofs/</code>, policies in <code>backend/policies/</code>.</p></div>
          <div><h5>Built with</h5><ul>
            <li><a href="https://www.saltdesignsystem.com">Salt design system</a> · J.P. Morgan · Apache-2.0</li>
            <li><a href="https://lean-lang.org">Lean 4</a> · Apache-2.0</li><li><a href="https://www.cedarpolicy.com">Cedar</a> and its <a href="https://github.com/cedar-policy/vscode-cedar">grammar</a> · Apache-2.0</li>
            <li><a href="https://shiki.style">Shiki</a> · MIT</li><li><a href="https://motion.dev">Motion</a> · MIT</li></ul></div>
          <div><h5>Assets</h5><ul>
            <li><a href="https://github.com/microsoft/fluentui-emoji">Fluent Emoji 3D</a> · Microsoft · MIT</li>
            <li><a href="https://github.com/MKAbuMattar/aws-icons">AWS architecture icons</a> · aws-icons · MIT</li>
            <li>Open Sans, PT Mono · OFL</li></ul></div>
        </div>
      </div>
      <motion.div className="wordmark" style={{ y }} aria-hidden>Sorted<i>.</i></motion.div>
    </footer>
  );
}

export default function Landing() {
  // Direct links from the README arrive before React mounts the target section.
  useEffect(() => {
    const hash = location.hash;
    if (!hash.startsWith("#s-")) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className="landing">
      <Header />
      <main>
        <Hero />
        <Peek /><Story /><Problems />
        <section className="sec" id="s-research">
          <div className="wrap">
            <StackLayout gap={1} className="sec-head">
              <Text styleAs="label" color="secondary">Research</Text>
              <ScrollWords className="sec-title" text="Built on top of decades of research" />
              <Text color="secondary">From Hall’s matching theorem in 1935 to modern access policies, follow the ideas behind each step of the draw.</Text>
            </StackLayout>
            <ResearchShelf />
          </div>
        </section>
        <Proof />
        <Privacy /><Aws />
      </main>
      <Footer />
    </div>
  );
}
