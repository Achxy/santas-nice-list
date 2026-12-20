import test from "node:test";
import assert from "node:assert/strict";
import { checklist, newDesk, readDesk, updateDesk } from "../src/checklist.js";

const start = (me = "", name = "") =>
  checklist({ step: 0, me, name, count: 5 });

test("a burst of keystrokes becomes one slip and checks the right slot on arrival", () => {
  const desk = newDesk();
  updateDesk(desk, 0, start(), 0, false);
  assert.deepEqual(readDesk(desk, 0).ticks, [false, false, true]);
  for (const [i, text] of ["S", "Sa", "Sam"].entries())
    updateDesk(desk, 0, start(text), 100 * (i + 1), false);
  assert.equal(readDesk(desk, 600).writing, true);
  assert.equal(readDesk(desk, 600).handing, 0);
  assert.ok(readDesk(desk, 790).handing > 0);
  assert.deepEqual(readDesk(desk, 1100).ticks, [false, false, true]);
  assert.deepEqual(readDesk(desk, 1750).ticks, [true, false, true]);
  assert.equal(readDesk(desk, 2100).handing, 0);
  assert.equal(desk.pending.size, 0);
});

test("a second field queues separately, erasing a value cancels its delivery", () => {
  const desk = newDesk();
  updateDesk(desk, 0, start(), 0, false);
  updateDesk(desk, 0, start("Sam"), 10, false);
  updateDesk(desk, 0, start("Sam", "Team"), 200, false);
  assert.equal(readDesk(desk, 580).target, 0);
  assert.equal(readDesk(desk, 1900).target, 1);
  updateDesk(desk, 0, start("Sam"), 2100, false);
  assert.equal(readDesk(desk, 2100).handing, 0);
  assert.deepEqual(readDesk(desk, 2100).ticks, [true, false, true]);
});

test("new steps replace old deliveries and reduced motion snaps to the final checklist", () => {
  const desk = newDesk();
  updateDesk(desk, 0, start(), 0, false);
  updateDesk(desk, 0, start("Sam"), 100, false);
  const rules = (stuck) => checklist({ step: 2, count: 3, edges: [], stuck });
  updateDesk(desk, 2, rules(true), 400, false);
  assert.deepEqual(readDesk(desk, 600).ticks, [true, false, false]);
  updateDesk(desk, 2, rules(false), 700, true);
  assert.deepEqual(readDesk(desk, 701).ticks, [true, true, true]);
  assert.equal(readDesk(desk, 1800).handing, 0);
});

test("long rosters follow the edited field without transferring checks to another guest", () => {
  const desk = newDesk();
  const people = Array.from({ length: 7 }, (_, i) => ({
    id: "guest-" + i,
    name: "",
    email: "",
  }));
  const entries = () => checklist({ step: 1, judge: false, people });
  updateDesk(desk, 1, entries(), 0, false);
  people[6].email = "sam@example.com";
  updateDesk(desk, 1, entries(), 40, false);
  assert.equal(readDesk(desk, 700).target, 3);
  assert.deepEqual(readDesk(desk, 1700).ticks, [false, false, false, true]);
  people.splice(6, 1);
  updateDesk(desk, 1, entries(), 1800, false);
  assert.deepEqual(readDesk(desk, 2100).ticks, [false, false]);
});
