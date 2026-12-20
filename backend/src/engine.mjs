// The untrusted-but-fast half of the draw. Every result it produces is re-checked
// by the Lean-verified `santa-check` binary before anything is stored.
import { randomInt } from "node:crypto";

/** allowed[i][j]: may i give to j? */
export function allowedMatrix(n, forbidden) {
  const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i !== j));
  for (const [a, b] of forbidden) if (a < n && b < n) A[a][b] = false;
  return A;
}

/** Fisher–Yates with a cryptographic RNG. */
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function isValid(f, A) {
  const n = A.length;
  if (f.length !== n) return false;
  const seen = new Set();
  for (let i = 0; i < n; i++) {
    if (!A[i][f[i]] || seen.has(f[i])) return false;
    seen.add(f[i]);
  }
  return true;
}

/** Maximum bipartite matching givers→recipients (Kuhn). Returns match arrays. */
export function maxMatching(A, order) {
  const n = A.length;
  const matchR = Array(n).fill(-1); // recipient -> giver
  const matchG = Array(n).fill(-1); // giver -> recipient
  const givers = order ?? [...Array(n).keys()];
  function augment(g, seen) {
    const rs = order ? shuffle([...Array(n).keys()]) : [...Array(n).keys()];
    for (const r of rs) {
      if (!A[g][r] || seen[r]) continue;
      seen[r] = true;
      if (matchR[r] === -1 || augment(matchR[r], seen)) {
        matchR[r] = g; matchG[g] = r; return true;
      }
    }
    return false;
  }
  for (const g of givers) augment(g, Array(n).fill(false));
  return { matchG, matchR };
}

/**
 * If no valid draw exists, return a Hall violator: a set of givers whose allowed
 * recipients number fewer than the set. (König: givers reachable by alternating
 * paths from an unmatched giver.) Returns null when a draw exists.
 */
export function hallViolator(A) {
  const n = A.length;
  const { matchG, matchR } = maxMatching(A);
  const free = matchG.findIndex((r) => r === -1);
  if (free === -1) return null;
  const Z = new Set([free]);
  const queue = [free];
  while (queue.length) {
    const g = queue.shift();
    for (let r = 0; r < n; r++) {
      if (A[g][r] && matchR[r] !== -1 && !Z.has(matchR[r])) {
        Z.add(matchR[r]);
        queue.push(matchR[r]);
      }
    }
  }
  const givers = [...Z].sort((a, b) => a - b);
  const recips = [];
  for (let r = 0; r < n; r++) if (givers.some((g) => A[g][r])) recips.push(r);
  return { givers, recipients: recips };
}

/**
 * Draw. Rejection sampling is exactly uniform over valid draws; with no exclusions
 * it needs ~e ≈ 2.72 attempts on average (derangements / n! → 1/e).
 * Heavily constrained groups fall back to a randomised matching (valid, not uniform).
 */
export function draw(n, forbidden, maxTries = 20000) {
  const A = allowedMatrix(n, forbidden);
  const violator = hallViolator(A);
  if (violator) return { ok: false, violator };
  for (let t = 1; t <= maxTries; t++) {
    const f = shuffle([...Array(n).keys()]);
    if (isValid(f, A)) return { ok: true, f, method: "rejection-sampling", attempts: t };
  }
  for (let t = 0; t < 50; t++) {
    const { matchG } = maxMatching(A, shuffle([...Array(n).keys()]));
    if (isValid(matchG, A)) return { ok: true, f: matchG, method: "randomised-matching", attempts: maxTries };
  }
  throw new Error("unreachable: Hall condition held but no matching found");
}

/**
 * A member drops out. Splice if safe (theorem Santa.Dropout.splice_valid),
 * otherwise re-draw only a small pocket of people around the gap.
 * `f` maps member index -> member index over `active` members.
 */
export function dropout(f, active, x, forbidden) {
  const g = active.find((i) => f[i] === x);
  const fx = f[x];
  const forb = new Set(forbidden.map(([a, b]) => `${a}>${b}`));
  const next = { ...Object.fromEntries(active.map((i) => [i, f[i]])) };
  delete next[x];
  if (fx !== g && !forb.has(`${g}>${fx}`)) {
    next[g] = fx;
    return { f: next, method: "splice", changed: 1 };
  }
  // pocket re-draw: g plus a few random others re-shuffle among their recipients
  const remaining = active.filter((i) => i !== x);
  for (let size = 3; size <= remaining.length; size++) {
    for (let attempt = 0; attempt < 200; attempt++) {
      const pocket = new Set([g, ...shuffle(remaining.filter((i) => i !== g)).slice(0, size - 1)]);
      const givers = [...pocket];
      const recips = givers.map((i) => (i === g ? fx : next[i]));
      const perm = shuffle([...recips]);
      const ok = givers.every((gi, k) => perm[k] !== gi && !forb.has(`${gi}>${perm[k]}`));
      if (ok) {
        givers.forEach((gi, k) => (next[gi] = perm[k]));
        return { f: next, method: "pocket-redraw", changed: givers.length };
      }
    }
  }
  return null; // caller does a full re-draw
}

/** Cycle structure — for the UI's "how the draw loops" picture (no names). */
export function cycleLengths(f) {
  const n = f.length, seen = Array(n).fill(false), out = [];
  for (let i = 0; i < n; i++) {
    if (seen[i]) continue;
    let len = 0, j = i;
    while (!seen[j]) { seen[j] = true; j = f[j]; len++; }
    out.push(len);
  }
  return out.sort((a, b) => b - a);
}
