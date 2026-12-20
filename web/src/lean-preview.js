// Field IDs stay attached to participants as the roster changes. Only the
// displayed seat indices follow the server's current ordering.
export function previewLines({
  step,
  edit,
  me,
  name,
  plays,
  players,
  judge,
  edges,
  stuck,
  budget,
  date,
}) {
  const lines = [];
  const { field, offset, seen } = edit;
  if (!field && !step) return lines;

  function add(id, text, cursor = text.length) {
    lines.push({ id, text, cursor });
  }
  function literal(id, prefix, value, suffix = "") {
    // Do not mirror contact details, even if pasted into an unrelated input.
    const raw = value.includes("@") ? "" : value;
    const quote = (s) => JSON.stringify(s.replace(/[\p{Cc}\p{Cf}]/gu, ""));
    const caret = id === field && offset != null ? offset : raw.length;
    add(
      id,
      prefix + quote(raw) + suffix,
      prefix.length + quote(raw.slice(0, caret)).length - 1,
    );
  }
  add("import", "import SantaProofs.Draw");
  if (step || seen.host) literal("host", "def host := ", me);
  if (step || seen.title)
    literal(
      "title",
      "def exchange := ",
      name || (step ? me.trim() + "’s Secret Santa" : ""),
    );
  // Reducible count lets Lean infer the bounds of Fin literals in checkHall.
  if (step || seen.count || seen.plays)
    add("count", `abbrev count : Nat := ${players.length}`);
  if (!judge && (step || seen.plays)) add("plays", `def hostPlays := ${plays}`);

  if (step >= 1) {
    add("roster", "def players : List String := [");
    players.forEach(({ id, name }, i) =>
      literal("name-" + id, "  ", name, i === players.length - 1 ? "]" : ","),
    );
    if (judge) {
      add("wishes", "def wishes : List String := [");
      players.forEach(({ id, wish }, i) =>
        literal("wish-" + id, "  ", wish, i === players.length - 1 ? "]" : ","),
      );
    }
  }
  if (step >= 2) {
    const pairs = edges.map(([i, j]) => `(${i}, ${j})`).join(", ");
    add("rule", "def blocked (i j : Fin count) : Bool :=");
    add("edges", `  [${pairs}].contains (i.val, j.val)`, pairs.length + 3);
    add("goal", "def possible : Prop :=");
    add("possible", "  ∃ f, Santa.Valid blocked f");
    if (stuck)
      add("hall", `#eval Santa.checkHall blocked [${stuck.givers.join(", ")}]`);
  }
  if (step >= 3) {
    const prefix = "def rupees : Nat := ";
    const valid = /^\d+$/.test(budget);
    add(
      "budget",
      valid ? prefix + budget : "-- Choose a budget",
      valid && offset != null && field === "budget"
        ? prefix.length + Math.min(offset, budget.length)
        : undefined,
    );
    if (date) literal("date", "def swapDay := ", date);
    else add("date", "-- Choose a date");
  }
  if (step === 4) add("review", "#check @Santa.check_iff count blocked");
  return lines;
}
