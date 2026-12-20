// Client copy of the draw maths, for the interactive explainers on the landing page.
export const rnd = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
export function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function allowed(n, forb) {
  const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i !== j));
  for (const [a, b] of forb) A[a][b] = false;
  return A;
}
export function hallViolator(A) {
  const n = A.length, mR = Array(n).fill(-1), mG = Array(n).fill(-1);
  const aug = (g, seen) => { for (let r = 0; r < n; r++) { if (!A[g][r] || seen[r]) continue; seen[r] = 1; if (mR[r] < 0 || aug(mR[r], seen)) { mR[r] = g; mG[g] = r; return true; } } return false; };
  for (let g = 0; g < n; g++) aug(g, []);
  const free = mG.indexOf(-1);
  if (free < 0) return null;
  const Z = new Set([free]), q = [free];
  while (q.length) { const g = q.shift(); for (let r = 0; r < n; r++) if (A[g][r] && mR[r] >= 0 && !Z.has(mR[r])) { Z.add(mR[r]); q.push(mR[r]); } }
  const givers = [...Z], recips = [];
  for (let r = 0; r < n; r++) if (givers.some((g) => A[g][r])) recips.push(r);
  return { givers, recips };
}
export function drawValid(n, forb) {
  const A = allowed(n, forb);
  for (let t = 0; t < 5000; t++) { const f = shuffle([...Array(n).keys()]); if (f.every((r, i) => A[i][r])) return f; }
  return null;
}
