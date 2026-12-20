import assert from "node:assert/strict";
import { test } from "node:test";
import { demoConfig } from "../src/demo-config.mjs";

const group = {
  name: "Snowed in", budget: 700, exchangeDate: "2028-02-29",
  participants: [{ name: " Sam ", wish: [" Socks "] }, { name: "Kim" }, { name: "Ana" }],
  exclusions: [[1, 2]],
};
const read = (changes) => demoConfig({ body: JSON.stringify({ ...group, ...changes }) });

test("empty requests still produce the original five seats", () => {
  const example = demoConfig({});
  assert.deepEqual(example, demoConfig({ body: "{}" }));
  assert.equal(example.participants.length, 5);
  assert.deepEqual(example.exclusions, [[1, 2], [2, 1]]);
});

test("keeps the judge first, trims wishes and preserves one-way rules", () => {
  const parsed = read();
  assert.equal(parsed.name, group.name);
  assert.deepEqual(parsed.participants[0], { name: "Sam", city: "Seat 01", wish: ["Socks"] });
  assert.deepEqual(parsed.participants[2], { name: "Ana", city: "Seat 03", wish: [] });
  assert.deepEqual(parsed.exclusions, [[1, 2]]);
  assert.deepEqual(parsed, demoConfig({ isBase64Encoded: true, body: Buffer.from(JSON.stringify(group)).toString("base64") }));
});

test("a fourth seat makes this two-way exclusion feasible", () => {
  const exclusions = [[1, 2], [2, 1]];
  assert.throws(() => read({ exclusions }), /No valid draw/);
  const participants = [...group.participants, { name: "Jo" }];
  assert.deepEqual(read({ exclusions, participants }).exclusions, exclusions);
});

test("rejects invalid settings and out-of-range or duplicate directed exclusions", () => {
  for (const changes of [
    { name: " " }, { name: "n".repeat(81) }, { budget: 0 }, { budget: "1200" }, { budget: -1 },
    { exchangeDate: "2026-02-29" }, { exchangeDate: "2027-13-11" }, { exchangeDate: "01/02/2026" },
    { participants: group.participants.slice(1) }, { participants: group.participants.concat(group.participants) },
    ...[null, [null], [[1, 1]], [[0, 3]], [[-1, 1]], [[1.5, 2]], [[1, 2], [1, 2]], [[0, "1"]], [[0, 1, 2]]]
      .map((exclusions) => ({ exclusions })),
  ]) assert.throws(() => read(changes));
});

test("rejects unexpected credentials, invalid people and malformed JSON", () => {
  assert.throws(() => demoConfig({ body: "{" }));
  assert.throws(() => demoConfig({ body: "null" }));
  assert.throws(() => read({ organizerPlays: false }));
  for (const first of [
    null, {}, { name: " " }, { name: "X".repeat(61) }, { name: "Judge", password: "unexpected" },
    { name: "Judge", email: "example@example.com" }, { name: "Judge", wish: "not an array" },
    { name: "Judge", wish: ["a", "b", "c", "d"] }, { name: "Judge", wish: ["x".repeat(101)] },
    { name: "Judge", wish: [" "] },
  ]) assert.throws(() => read({ participants: [first, ...group.participants.slice(1)] }));
});

test("a custom judge group can explicitly clear every exclusion", () => {
  const config = read({exclusions: []});
  assert.deepEqual(config.exclusions, []);
  assert.equal(config.participants.length, 3);
});
