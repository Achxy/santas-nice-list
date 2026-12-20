// Differential test: JS checker vs Lean-verified checker on random instances,
// in the spirit of Cedar's Lean-vs-Rust differential testing.
import { allowedMatrix, isValid, draw, hallViolator, dropout } from "../src/engine.mjs";
import { leanCheckDraw, leanCheckImpossible } from "../src/lean.mjs";
import { randomInt } from "node:crypto";
let agree = 0, draws = 0, impossible = 0, splices = 0, pockets = 0;
const N = Number(process.argv[2] ?? 2000);
for (let t = 0; t < N; t++) {
  const n = 2 + randomInt(9);
  const forbidden = [];
  for (let k = randomInt(n * 2); k > 0; k--) forbidden.push([randomInt(n), randomInt(n)]);
  const A = allowedMatrix(n, forbidden);
  // random (often invalid) candidate
  const cand = Array.from({ length: n }, () => randomInt(n));
  const js = isValid(cand, A), lean = leanCheckDraw(cand, forbidden).valid;
  if (js !== lean) throw new Error(`MISMATCH ${JSON.stringify({ cand, forbidden, js, lean })}`);
  agree++;
  const r = draw(n, forbidden);
  if (r.ok) {
    if (!leanCheckDraw(r.f, forbidden).valid) throw new Error("draw rejected by Lean");
    draws++;
    if (n >= 3) {
      const active = [...Array(n).keys()];
      const x = randomInt(n);
      const d = dropout(r.f, active, x, forbidden);
      if (d) {
        // re-index remaining people to 0..n-2 and let Lean check
        const rem = active.filter((i) => i !== x), idx = new Map(rem.map((p, k) => [p, k]));
        const f2 = rem.map((p) => idx.get(d.f[p]));
        const forb2 = forbidden.filter(([a, b]) => a !== x && b !== x).map(([a, b]) => [idx.get(a), idx.get(b)]);
        if (!leanCheckDraw(f2, forb2).valid) throw new Error("dropout repair rejected by Lean " + JSON.stringify({ f: r.f, x, d, forbidden }));
        d.method === "splice" ? splices++ : pockets++;
      }
    }
  } else {
    if (!leanCheckImpossible(n, r.violator.givers, forbidden).impossible) throw new Error("certificate rejected");
    impossible++;
  }
}
console.log(JSON.stringify({ instances: N, checkerAgreement: agree, drawsVerified: draws, impossibilityCertificatesVerified: impossible, splices, pocketRedraws: pockets }));
