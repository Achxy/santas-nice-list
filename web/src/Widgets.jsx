import { useEffect, useMemo, useState } from "react";
import { Banner, BannerContent, Button, Card, Checkbox, CheckboxGroup, FlexLayout, GridLayout, StackLayout, Tag, Text, Label, LinearProgress } from "@salt-ds/core";
import { RefreshIcon } from "@salt-ds/icons";
import { allowed, hallViolator, shuffle, drawValid } from "./santa.js";
import cedarGrammar from "./grammars/cedar.tmLanguage.json";
import { useMode } from "./main.jsx";
import { ChitGuide } from "./ChitElf.jsx";

export const E = (n) => `/assets/emoji/${n}_3d.webp`;
const FRIENDS = ["Achu", "Aryan", "Meera", "Kabir", "Diya", "Rohan", "Anjali", "Farhan"];

/* ── Code blocks: Shiki (MIT) with the official Lean 4 grammar and the official Cedar grammar (cedar-policy/vscode-cedar, Apache-2.0) ── */
let hl;
async function highlighter() {
  // Fine-grained Shiki: four grammars and two themes, with the JavaScript regex engine (no WASM).
  if (!hl) hl = Promise.all([import("shiki/core"), import("shiki/engine/javascript")]).then(([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) =>
    createHighlighterCore({
      themes: [import("@shikijs/themes/github-light-default"), import("@shikijs/themes/github-dark-default")],
      langs: [import("@shikijs/langs/javascript"), import("@shikijs/langs/lean"), import("@shikijs/langs/json"), { ...cedarGrammar, name: "cedar" }],
      engine: createJavaScriptRegexEngine({ forgiving: true }),
    }));
  return hl;
}
export function Code({ code, lang, title }) {
  const [mode] = useMode();
  const [html, setHtml] = useState("");
  useEffect(() => {
    let on = true;
    highlighter().then((h) => on && setHtml(h.codeToHtml(code, { lang, theme: mode === "dark" ? "github-dark-default" : "github-light-default" })));
    return () => { on = false; };
  }, [code, lang, mode]);
  return (
    <Card className="codecard" variant="secondary">
      {title && <Text styleAs="label" color="secondary" className="codetitle">{title}</Text>}
      {html ? <div className="shiki-wrap" dangerouslySetInnerHTML={{ __html: html }} /> : <pre className="shiki-wrap plain">{code}</pre>}
    </Card>
  );
}

export const LEAN = `structure Valid (forb : Fin n → Fin n → Bool) (f : Fin n → Fin n) : Prop where
  noSelf : ∀ i, f i ≠ i                 -- nobody draws themselves
  noForb : ∀ i, forb i (f i) = false    -- respects family rules
  inj    : ∀ i j, f i = f j → i = j     -- one gift each

theorem check_iff : check forb f = true ↔ Valid forb f

theorem checkHall_sound (h : checkHall forb A = true) :
    ¬ ∃ f, Valid forb f

theorem splice_valid (hno2 : f x ≠ g) (hallow : forb g (f x) = false) :
    ValidOn (S.erase x) forb (splice f x g)`;

export const CEDAR = `@id("giver-reads-own-assignment")
permit (principal, action == Santa::Action::"ReadAssignment", resource)
when { resource.giver == principal };

@id("nobody-else-reads-assignments")
forbid (principal, action == Santa::Action::"ReadAssignment", resource)
unless { resource.giver == principal };`;

export const DENY = `{
  "error": "Denied by Cedar policy",
  "decision": "DENY",
  "determiningPolicies": ["nobody-else-reads-assignments"]
}`;

/* ── Problem one: the hat ── */
const asList = new Intl.ListFormat("en", { type: "conjunction" });
export function HatWidget({ guided = false }) {
  const [f, setF] = useState(null);
  const [t, setT] = useState({ tries: 0, fails: 0 });
  const pull = (k) => {
    let fails = 0, last;
    for (let i = 0; i < k; i++) { last = shuffle([...FRIENDS.keys()]); if (last.some((r, j) => r === j)) fails++; }
    setF(last); setT((x) => ({ tries: x.tries + k, fails: x.fails + fails }));
  };
  const rate = t.tries ? (100 * t.fails) / t.tries : 0;
  const selves = FRIENDS.filter((_, i) => f?.[i] === i);
  const bad = selves.length > 0;
  return (
    <Card className="widget">
      <StackLayout gap={2}>
        <FlexLayout justify="space-between" align="center" wrap>
          <Text styleAs="h4">Pull eight chits from a hat</Text>
          {f && <Tag variant="secondary" category={bad ? 20 : 3}>{bad ? "Void: someone drew themselves" : "Valid draw"}</Tag>}
        </FlexLayout>
        <GridLayout columns={{ xs: 2, sm: 4 }} gap={1}>
          {FRIENDS.map((n, i) => (
            <div key={n} className={`chit ${f && f[i] === i ? "self" : ""}`}>
              <Label color="secondary">{n} gives to</Label>
              <Text styleAs="h4">{f ? FRIENDS[f[i]] : "?"}</Text>
            </div>
          ))}
        </GridLayout>
        <FlexLayout gap={1} wrap>
          <Button sentiment="accented" onClick={() => pull(1)}>Pull the chits</Button>
          <Button appearance="bordered" onClick={() => pull(100)}>Pull 100 times</Button>
        </FlexLayout>
        {guided && (
          <ChitGuide title={!f ? "Give it a tug!" : bad ? "Oops, back in the hat!" : "A perfect draw!"} mood={!f ? "hint" : bad ? "oops" : "happy"} reaction={t.tries}>
            {!f ? "Pull the chits and see if anyone picks their own name."
              : bad ? `${asList.format(selves)} drew ${selves.length === 1 ? "their own name" : "their own names"} on the last pull. Everyone has to try again.`
              : "On the last pull, all eight friends picked someone else. Everyone gets one present!"}
          </ChitGuide>
        )}
        <LinearProgress value={rate} aria-label="Share of failed draws" />
        <Text color="secondary">{t.tries ? `${t.fails} of ${t.tries} draws failed (${rate.toFixed(1)}%). Theory says 63.2%.` : guided ? "Pull 100 times to see how often the whole group has to start over." : "Each failed draw means everyone puts their chit back and tries again."}</Text>
      </StackLayout>
    </Card>
  );
}

/* ── Problem two: family rules and Hall's theorem ── */
export function HallWidget({ guided = false }) {
  const people = ["Asha", "Bilal", "Chitra", "Dev"];
  const rules = [
    { id: "ab", label: "Asha and Bilal are married", pairs: [[0, 1], [1, 0]] },
    { id: "ad", label: "Asha and Dev are siblings", pairs: [[0, 3], [3, 0]] },
    { id: "bd", label: "Bilal had Dev last year", pairs: [[1, 3], [3, 1]] },
  ];
  const [on, setOn] = useState(["ab"]);
  const forb = rules.filter((r) => on.includes(r.id)).flatMap((r) => r.pairs);
  const v = hallViolator(allowed(4, forb));
  const f = useMemo(() => (v ? null : drawValid(4, forb)), [on.join()]);
  return (
    <Card className="widget">
      <StackLayout gap={2}>
        <Text styleAs="h4">Add the family rules</Text>
        <CheckboxGroup checkedValues={on} onChange={(e) => { const x = e.target.value; setOn(on.includes(x) ? on.filter((y) => y !== x) : [...on, x]); }}>
          {rules.map((r) => <Checkbox key={r.id} value={r.id} label={r.label} />)}
        </CheckboxGroup>
        {guided ? (
          <ChitGuide title={v ? "One name short!" : "Everyone fits!"} mood={v ? "oops" : "happy"} reaction={on.join()}>
            {v ? `${asList.format(v.givers.map(i => people[i]))} can only give to ${people[v.recips[0]]}. They need two different names. Untick any rule to fix it.`
              : <>Try all three rules to see where we get stuck. Right now, this works:<br />{f?.map((r, i) => `${people[i]} → ${people[r]}`).join(", ")}.</>}
          </ChitGuide>
        ) : v ? (
          <Banner status="error"><BannerContent>
            <Text><strong>No valid draw exists.</strong> {v.givers.map((g) => people[g]).join(" and ")} can only give to {v.recips.length ? v.recips.map((r) => people[r]).join(" and ") : "nobody"}. Certificate checked by <code>Santa.checkHall_sound</code>.</Text>
          </BannerContent></Banner>
        ) : (
          <Banner status="success"><BannerContent>
            <Text><strong>A valid draw exists.</strong> For example {f && f.map((r, i) => `${people[i]} → ${people[r]}`).join(", ")}. Accepted by <code>Santa.check</code>.</Text>
          </BannerContent></Banner>
        )}
      </StackLayout>
    </Card>
  );
}

/* ── Problem three: dropout splice, drawn as a ring ── */
function Ring({ names, f, gone, hl, onPick }) {
  const S = 360, R = 130, c = S / 2;
  const P = names.map((_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / names.length; return [c + R * Math.cos(a), c + R * Math.sin(a)]; });
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="ring" role="img" aria-label="Who gives to whom">
      <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" className="arrhead" /></marker></defs>
      {f.map((to, i) => {
        if (to == null || gone.includes(i)) return null;
        const [x1, y1] = P[i], [x2, y2] = P[to], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), k = 30 / L;
        const mx = (x1 + x2) / 2 - dy * 0.18, my = (y1 + y2) / 2 + dx * 0.18;
        return <path key={i} className={`edge ${hl.includes(i) ? "hot" : ""}`} d={`M${x1 + dx * k},${y1 + dy * k} Q${mx},${my} ${x2 - dx * k},${y2 - dy * k}`} markerEnd="url(#arr)" />;
      })}
      {names.map((n, i) => (
        <g key={n} className={`node ${gone.includes(i) ? "gone" : ""} ${hl.includes(i) ? "hot" : ""}`} onClick={() => onPick(i)} tabIndex={0} role="button" aria-label={`${n} drops out`} onKeyDown={(e) => e.key === "Enter" && onPick(i)}>
          <circle cx={P[i][0]} cy={P[i][1]} r="26" /><text x={P[i][0]} y={P[i][1] + 5} textAnchor="middle">{n}</text>
        </g>
      ))}
    </svg>
  );
}
export function SpliceWidget({ guided = false }) {
  const names = ["Achu", "Meera", "Kabir", "Diya", "Rohan", "Anjali"];
  const start = [2, 0, 1, 5, 3, 4];
  const [f, setF] = useState(start), [gone, setGone] = useState([]), [hl, setHl] = useState([]);
  const [msg, setMsg] = useState({ s: "info", t: "Tap a name to make them drop out on 23 December." });
  const pick = (x) => {
    if (gone.includes(x)) return;
    const alive = names.map((_, i) => i).filter((i) => !gone.includes(i));
    if (alive.length <= 3) return setMsg({ s: "warning", title: "Just three left!", t: "We need at least three friends. Hit Reset to bring everyone back." });
    const g = f.findIndex((to, i) => to === x && !gone.includes(i)), fx = f[x], nf = [...f];
    if (fx !== g) {
      nf[g] = fx; nf[x] = null; setF(nf); setGone([...gone, x]); setHl([g]);
      setMsg({ s: "success", title: "One little switch!", note: `${names[x]} left, so ${names[g]} now gives to ${names[fx]}. Everyone else keeps their card.`, t: `${names[x]} is out. ${names[g]} takes over ${names[x]}'s giftee. One card changes and nobody else learns anything (Santa.Dropout.splice_valid).` });
    } else {
      const h = alive.filter((i) => i !== x && i !== g)[0];
      nf[g] = f[h]; nf[h] = g; nf[x] = null; setF(nf); setGone([...gone, x]); setHl([g, h]);
      setMsg({ s: "warning", title: "A tricky pair!", note: `${names[x]} and ${names[g]} drew each other. With ${names[x]} gone, ${names[g]} would get their own name! Now ${names[g]} gives to ${names[f[h]]} and ${names[h]} gives to ${names[g]}.`, t: `${names[x]} and ${names[g]} were drawing each other, so a splice would make ${names[g]} draw themselves (Santa.Dropout.splice_twoCycle_fails). Sorted re-draws a pocket of two people instead, and Lean checks it.` });
    }
  };
  const reset = (to = start) => { setF(to); setGone([]); setHl([]); setMsg({ s: "info", t: "Tap a name to make them drop out on 23 December." }); };
  return (
    <Card className="widget">
      <StackLayout gap={2}>
        <Text styleAs="h4">A friend drops out after the draw</Text>
        <Ring names={names} f={f} gone={gone} hl={hl} onPick={pick} />
        {guided ? (
          <ChitGuide title={msg.title || "Who’s away?"} mood={msg.s === "info" ? "hint" : msg.s === "success" ? "happy" : "oops"} reaction={gone.join() + msg.s}>
            {msg.note || (msg.s !== "info" ? msg.t : f[0] === 1 ? "Each pair drew each other. Tap a name to see why we need to change two cards." : "Tap Kabir or any friend to see who needs a new card when they leave.")}
          </ChitGuide>
        ) : <Banner status={msg.s}><BannerContent><Text>{msg.t}</Text></BannerContent></Banner>}
        <FlexLayout gap={1} wrap>
          <Button appearance="bordered" onClick={() => reset()}><RefreshIcon aria-hidden /> Reset</Button>
          <Button appearance="transparent" onClick={() => reset([1, 0, 3, 2, 5, 4])}>Try pairs that swap</Button>
        </FlexLayout>
        <Text styleAs="label" color="secondary">This picture is only for the explainer. In the real app the arrows stay sealed in AWS KMS.</Text>
      </StackLayout>
    </Card>
  );
}
