import { useMemo, useState } from "react";
import { CycleRing } from "./Rough.jsx";
import { allowed, hallViolator, shuffle, drawValid } from "./santa.js";

export const E = (n) => `/assets/emoji/${n}_3d.png`;
const FRIENDS = ["Achu", "Aryan", "Meera", "Kabir", "Diya", "Rohan", "Anjali", "Farhan"];

export function HatWidget() {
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

export function HallWidget() {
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

export function SpliceWidget() {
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

export const LEAN_HTML = `<span class="c">-- proofs/SantaProofs/Draw.lean</span>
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
export function Code({ html }) { return <pre className="code" dangerouslySetInnerHTML={{ __html: html }} />; }

export const CEDAR = `<span class="c">// backend/policies/santa.cedar, enforced by Amazon Verified Permissions</span>
<span class="k">permit</span> (principal, action == Santa::Action::<span class="s">"ReadAssignment"</span>, resource)
<span class="k">when</span>   { resource.giver == principal };

<span class="k">forbid</span> (principal, action == Santa::Action::<span class="s">"ReadAssignment"</span>, resource)
<span class="k">unless</span> { resource.giver == principal };   <span class="c">// organiser included</span>`;

export function Arch() {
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

