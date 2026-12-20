import { allowed, hallViolator } from "./santa.js";

// Keep rules attached to people across edits. Resolve IDs to the API's zero-based
// indices only after assembling the roster in the order createGroup uses.
export function prepareExchange({ organizer, plays, people, exclusions }) {
  const host = { ...organizer, id: "host" };
  const roster = (plays ? [host, ...people] : people).map((p) => ({
    ...p,
    name: p.name.trim(),
    email: p.email.trim().toLowerCase(),
  }));
  const indices = new Map(roster.map((p, i) => [p.id, i]));
  // null is the untouched setup. An explicit [] must survive edits and backtracking.
  // A two-way exclusion between two of three players would make a draw impossible.
  const rules =
    exclusions ?? (roster.length >= 2 ? [[roster[0].id, roster[1].id]] : []);
  const edges = rules
    .filter(([a, b]) => a !== b && indices.has(a) && indices.has(b))
    .map(([a, b]) => [indices.get(a), indices.get(b)]);
  const emails = roster.map((p) => p.email);
  if (!plays) emails.push(organizer.email.trim().toLowerCase());
  let error = "";
  if (roster.length < 3) error = "Invite at least three players.";
  else if (roster.some((p) => !p.name)) error = "Give every player a name.";
  else if (roster.some((p) => !(p.id === "host" && !p.email) && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.email)))
    error = "Enter a valid email for each player.";
  else if (new Set(emails).size !== emails.length)
    error = "Use a different email for each friend, separate from your own.";
  const stuck =
    !error && edges.length ? hallViolator(allowed(roster.length, edges)) : null;
  return { roster, rules, edges, stuck, error };
}

// The map and the name picker share the same directed exclusions. If only
// one direction exists, blocking both adds the missing direction once.
export function changePair(rules, from, to, both, block) {
  if (from === to) return rules;
  const directions = both
    ? [
        [from, to],
        [to, from],
      ]
    : [[from, to]];
  const has = (list, [a, b]) => list.some(([x, y]) => x === a && y === b);
  return block
    ? [...rules, ...directions.filter((pair) => !has(rules, pair))]
    : rules.filter((pair) => !has(directions, pair));
}
