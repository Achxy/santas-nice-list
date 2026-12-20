import assert from "node:assert/strict";
import test from "node:test";
import { previewLines } from "../src/lean-preview.js";

const data = {
  step: 0,
  edit: { field: null, seen: {} },
  judge: false,
  plays: true,
  me: "Asha",
  name: "",
  players: [
    { id: "host", name: "Asha" },
    { id: "g1", name: "Bilal" },
    { id: "g2", name: "Chitra" },
  ],
  budget: "",
  date: "",
  edges: [[0, 1]],
};
const lines = (fields = {}) => previewLines({ ...data, ...fields });
const text = (fields) =>
  lines(fields)
    .map((l) => l.text)
    .join("\n");

test("an untouched editor starts empty even with a prefilled judge roster", () => {
  assert.equal(text(), "");
  assert.equal(text({ judge: true }), "");
  const edit = { field: "host", seen: { host: true } };
  assert.equal(text({ edit }), 'import SantaProofs.Draw\ndef host := "Asha"');
  assert.equal(
    text({ edit, me: "" }),
    'import SantaProofs.Draw\ndef host := ""',
  );
  assert.equal(
    text({ edit: { field: "count", seen: { count: true } } }),
    "import SantaProofs.Draw\nabbrev count : Nat := 3",
  );
});
test("typing, editing in a quoted name and backtracking track the actual insertion point", () => {
  const me = 'A"sha';
  const edit = { field: "host", seen: { host: true, title: true }, offset: 2 };
  const host = lines({ me, edit }).find((l) => l.id === "host");
  assert.equal(host.text.slice(0, host.cursor), 'def host := "A\\"');
  assert.equal(host.text.slice(host.cursor), 'sha"');
  assert.doesNotMatch(text({ edit, me }), /blocked|possible|count|rupees/);
  assert.doesNotMatch(text({ step: 1 }), /blocked|possible|rupees/);
});
test("seats, directional edges, gifts and the final theorem follow their own steps", () => {
  assert.match(text({ step: 1 }), /"Chitra"/);
  const people = data.players.slice(1);
  const modified = text({ step: 1, players: people, plays: false });
  assert.match(modified, /count : Nat := 2/);
  assert.match(modified, /hostPlays := false/);
  assert.match(text({ step: 2 }), /\[\(0, 1\)\].contains/);
  assert.match(text({ step: 2, edges: [] }), /\[\].contains/);
  assert.match(
    text({ step: 2, stuck: { givers: [0, 1] } }),
    /#eval Santa.checkHall blocked \[0, 1\]/,
  );
  assert.doesNotMatch(text({ step: 2 }), /rupees|swapDay|#check/);
  assert.match(
    text({ step: 3, budget: "800", date: "2026-12-25" }),
    /rupees : Nat := 800\ndef swapDay := "2026-12-25"/,
  );
  assert.match(text({ step: 4 }), /#check @Santa.check_iff count blocked/);
});
test("contact fields and pasted addresses never appear in Lean strings", () => {
  const email = "example@private.invalid";
  const players = [
    { id: "host", name: email, wish: email, email, password: "secret" },
  ];
  const code = text({
    step: 4,
    judge: true,
    me: email,
    name: email,
    budget: email,
    date: email,
    players,
  });
  assert.doesNotMatch(code, /@private|example|secret/i);
});
