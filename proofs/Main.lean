import SantaProofs

/-!
`santa-check` — the verified gatekeeper that runs inside AWS Lambda.

Input (whitespace separated, on stdin):

    draw <n> <f_0> … <f_{n-1}> <m> <a_1> <b_1> … <a_m> <b_m>
    hall <n> <k> <g_1> … <g_k>   <m> <a_1> <b_1> … <a_m> <b_m>

`a b` pairs are forbidden (a must not give to b). Output is one JSON line.

The decision is made by `Santa.check` / `Santa.checkHall`, whose meaning is fixed by the
theorems `Santa.check_iff` and `Santa.checkHall_sound`. The parser below is the only
unverified code on this path (the trusted base).
-/
open Santa

def toFin (n : Nat) (hn : 0 < n) (v : Nat) : Fin n := ⟨v % n, Nat.mod_lt _ hn⟩

def mkForb (n : Nat) (hn : 0 < n) (pairs : List (Nat × Nat)) : Fin n → Fin n → Bool :=
  fun i j => pairs.any (fun p => toFin n hn p.1 == i && toFin n hn p.2 == j)

def readPairs : List Nat → Nat → Option (List (Nat × Nat))
  | _, 0 => some []
  | a :: b :: rest, k + 1 => (readPairs rest k).map ((a, b) :: ·)
  | _, _ => none

def run (toks : List String) : String :=
  match toks with
  | mode :: rest =>
    let nums := rest.filterMap String.toNat?
    if nums.length != rest.length then "{\"ok\":false,\"error\":\"parse\"}" else
    match mode, nums with
    | "draw", n :: more =>
      if hn : 0 < n then
        let fs := more.take n
        match more.drop n with
        | m :: ps =>
          match readPairs ps m with
          | none => "{\"ok\":false,\"error\":\"pairs\"}"
          | some pairs =>
            if fs.length != n || fs.any (· ≥ n) || pairs.any (fun p => p.1 ≥ n || p.2 ≥ n) then
              "{\"ok\":false,\"error\":\"range\"}"
            else
              let arr := fs.toArray
              let f : Fin n → Fin n := fun i => toFin n hn (arr[i.val]!)
              let ok := check (mkForb n hn pairs) f
              s!"\{\"ok\":true,\"mode\":\"draw\",\"valid\":{ok},\"theorem\":\"Santa.check_iff\"}"
        | [] => "{\"ok\":false,\"error\":\"pairs\"}"
      else "{\"ok\":false,\"error\":\"empty\"}"
    | "hall", n :: k :: more =>
      if hn : 0 < n then
        let gs := more.take k
        match more.drop k with
        | m :: ps =>
          match readPairs ps m with
          | none => "{\"ok\":false,\"error\":\"pairs\"}"
          | some pairs =>
            if gs.length != k || gs.any (· ≥ n) || pairs.any (fun p => p.1 ≥ n || p.2 ≥ n) then
              "{\"ok\":false,\"error\":\"range\"}"
            else
              let ok := checkHall (mkForb n hn pairs) (gs.map (toFin n hn))
              s!"\{\"ok\":true,\"mode\":\"hall\",\"impossible\":{ok},\"theorem\":\"Santa.checkHall_sound\"}"
        | [] => "{\"ok\":false,\"error\":\"pairs\"}"
      else "{\"ok\":false,\"error\":\"empty\"}"
    | _, _ => "{\"ok\":false,\"error\":\"mode\"}"
  | [] => "{\"ok\":false,\"error\":\"empty\"}"

def main : IO Unit := do
  let stdin ← IO.getStdin
  let input ← stdin.readToEnd
  let toks := ((input.map (fun c => if c.isWhitespace then ' ' else c)).splitOn " ").filter (· ≠ "")
  IO.println (run toks)
