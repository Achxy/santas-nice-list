// Bridge to the Lean-verified checker (proofs/Main.lean → bin/santa-check).
import { execFileSync } from "node:child_process";
import { copyFileSync, chmodSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const BIN = process.env.SANTA_CHECK ??
  path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "bin", "santa-check");

// Lambda zips can drop the executable bit, so run a chmod'ed copy from /tmp.
let exe = null;
function binary() {
  if (exe) return exe;
  if (BIN.startsWith("/var/task")) {
    exe = "/tmp/santa-check";
    if (!existsSync(exe)) { copyFileSync(BIN, exe); chmodSync(exe, 0o755); }
  } else exe = BIN;
  return exe;
}

function run(input) {
  const out = execFileSync(binary(), { input, timeout: 5000 }).toString().trim();
  return JSON.parse(out);
}

/** Lean decides: is `f` a valid draw? (theorem Santa.check_iff) */
export function leanCheckDraw(f, forbidden) {
  const pairs = forbidden.flat();
  return run(`draw ${f.length} ${f.join(" ")} ${forbidden.length} ${pairs.join(" ")}`);
}

/** Lean decides: does this certificate prove no draw exists? (theorem Santa.checkHall_sound) */
export function leanCheckImpossible(n, givers, forbidden) {
  const pairs = forbidden.flat();
  return run(`hall ${n} ${givers.length} ${givers.join(" ")} ${forbidden.length} ${pairs.join(" ")}`);
}
