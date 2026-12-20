import test from "node:test";
import assert from "node:assert/strict";
import { allowedMatrix, hallViolator, isValid } from "../../backend/src/engine.mjs";
import { changePair, prepareExchange } from "../src/exchange.js";

const organizer = { name: "Asha", email: "asha@example.org" };
const people = ["Bilal", "Chitra", "Dev", "Esha"].map((name) => ({
  id: name[0], name, email: name.toLowerCase() + "@example.org",
}));
const prepare = (overrides) => prepareExchange({
  organizer, plays: true, people: people.slice(0, 3), exclusions: [], ...overrides,
});

test("the organiser comes first when playing and names and emails are normalised", () => {
  const { roster, error } = prepare({
    people: [{ id: "B", name: " Bilal ", email: " BILAL@example.org " }, people[1]],
  });
  assert.equal(error, "");
  assert.deepEqual(roster, [{ id: "host", ...organizer }, people[0], people[1]]);
});

test("removing a player or sitting out never transfers their rules to another person", () => {
  const exclusions = [["host", "D"], ["B", "C"], ["C", "E"], ["D", "B"]];
  const remaining = [people[0], people[2], people[3]];
  const playing = prepare({ people: remaining, exclusions });
  assert.deepEqual(playing.edges, [[0, 2], [2, 1]]);
  const sittingOut = prepare({ people: remaining, exclusions, plays: false });
  assert.deepEqual(sittingOut.roster, remaining);
  assert.deepEqual(sittingOut.edges, [[1, 0]]);
  assert.equal(sittingOut.error, "");
});

test("a one-way rule leaves the reverse draw legal, a mutual rule can block both", () => {
  const oneWay = prepare({ people: people.slice(0, 2), exclusions: [["B", "C"]] });
  const matrix = allowedMatrix(3, oneWay.edges);
  assert.ok(isValid([2, 0, 1], matrix));
  assert.ok(!isValid([1, 2, 0], matrix));
  assert.equal(oneWay.stuck, null);

  const mutual = prepare({ people: people.slice(0, 2), exclusions: [["B", "C"], ["C", "B"]] });
  assert.equal(mutual.error, "");
  assert.deepEqual(mutual.stuck.givers.toSorted(), [1, 2]);
  assert.deepEqual(mutual.stuck.recips, [0]);
});

test("all 64 directed rule sets agree with the server and exhaustive three-player draws", () => {
  const ids = ["B", "C", "D"];
  const rules = ids.flatMap(a => ids.filter(b => a !== b).map(b => [a, b]));
  const draws = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (let mask = 0; mask < 64; mask++) {
    const exclusions = rules.filter((_, bit) => mask & (1 << bit));
    const { edges, stuck, error } = prepare({ plays: false, exclusions });
    assert.equal(error, "");
    const matrix = allowedMatrix(3, edges);
    const legal = draws.filter(draw => draw.every((to, from) =>
      to !== from && !exclusions.some(([a, b]) => a === ids[from] && b === ids[to])));
    assert.deepEqual(draws.filter(draw => isValid(draw, matrix)), legal);
    assert.equal(stuck === null, legal.length > 0);
    assert.equal(stuck === null, hallViolator(matrix) === null);
    if (stuck) {
      const recipients = [0, 1, 2].filter(to => stuck.givers.some(from => matrix[from][to]));
      assert.deepEqual(stuck.recips, recipients);
      assert.ok(recipients.length < new Set(stuck.givers).size);
    }
  }
});

test("invalid rosters report an error before group creation", () => {
  const change = (fields) => [people[0], { ...people[1], ...fields }, people[2]];
  for (const options of [
    { plays: false, people: people.slice(0, 2) },
    { people: change({ name: "  " }) },
    { people: change({ email: "not-an-email" }) },
    { people: change({ email: "  BILAL@example.org" }) },
    { people: change({ email: "ASHA@example.org" }) },
    { plays: false, people: change({ email: organizer.email }) },
  ]) assert.ok(prepare(options).error, JSON.stringify(options));
});

test("the starter rule is one feasible directed edge for three or more active players", () => {
  for (const plays of [true, false]) {
    for (let n = 3; n <= people.length + Number(plays); n++) {
      const initial = prepare({ plays, people: people.slice(0, n - Number(plays)), exclusions: null });
      assert.equal(initial.error, "");
      assert.equal(initial.stuck, null);
      assert.deepEqual(initial.rules, [[initial.roster[0].id, initial.roster[1].id]]);
      assert.deepEqual(initial.edges, [[0, 1]]);
      const clear = prepare({ plays, people, exclusions: [] });
      assert.deepEqual(clear.edges, []);
      assert.equal(clear.stuck, null);
      const matrix = allowedMatrix(clear.roster.length, clear.edges);
      matrix.forEach((row, i) => row.forEach((possible, j) => assert.equal(possible, i !== j)));
    }
  }
});

test("map edits can add, extend and remove rules without duplicates or self-edges", () => {
  const initial = prepare({ exclusions: null }).rules;
  assert.deepEqual(changePair(initial, "host", "host", true, true), initial);
  assert.deepEqual(changePair(initial, "host", "B", false, true), initial);
  const both = changePair(initial, "host", "B", true, true);
  assert.deepEqual(both, [["host", "B"], ["B", "host"]]);
  assert.deepEqual(changePair(both, "B", "host", false, false), initial);
  assert.deepEqual(changePair(both, "host", "B", true, false), []);
  const plus = changePair(both, "C", "D", false, true);
  assert.deepEqual(changePair(plus, "B", "host", true, false), [["C", "D"]]);
  assert.deepEqual(prepare({exclusions: initial, plays:false}).edges, []);
});

test("only the host can defer their email until review, where every address must be unique", () => {
  const pending = { name: "Asha", email: "" };
  assert.equal(prepare({ organizer: pending }).error, "");
  assert.match(prepare({ organizer: pending, people: [{...people[0], email:""}, people[1]] }).error, /valid email/);
  for (const plays of [false,true]) {
    const signedIn = { ...pending, email: people[1].email.toUpperCase() };
    assert.match(prepare({ organizer: signedIn, plays }).error, /different email/);
  }
});
