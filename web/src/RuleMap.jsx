import { useId, useState } from "react";
import { changePair } from "./exchange.js";
import "./rule-map.css";

const charms = [
  "gift",
  "tree",
  "snowman",
  "bell",
  "scarf",
  "cocoa",
  "list",
  "snowflake",
  "letter",
  "candle",
];

export function labelPlayers(roster) {
  const counts = new Map();
  for (const { name } of roster) counts.set(name, (counts.get(name) || 0) + 1);
  return roster.map(({ id, name }, i) => ({
    id,
    label: counts.get(name) > 1 ? `${name} (#${i + 1})` : name,
    art: `/assets/pixel/${charms[i % charms.length]}.svg`,
  }));
}

// Only the selected giver's edges are highlighted. Other exclusions stay
// visible, so a two-way rule has two arrows even when the giver changes.
function Threads({ people, blocked, giver }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const positions = new Map(people.map(({ id }, i) => [id, i * 48 + 24]));
  const paths = [];
  function connect(a, b, selected) {
    const y = positions.get(a),
      end = positions.get(b);
    if (y === end || end == null || y == null) return;
    const denied = blocked.get(a)?.has(b);
    const d = `M0 ${y} C64 ${y}, 76 ${end}, 140 ${end}`;
    paths.push(
      <path
        key={selected ? "focus-" + b : "side-" + a + "-" + b}
        className={`thread ${denied ? "thread-stop" : "thread-go"} ${selected ? "thread-active" : "thread-muted"}`}
        d={d}
        markerEnd={`url(#${id}-${denied ? "stop" : "go"})`}
      />,
    );
  }
  for (const [a, targets] of blocked) {
    if (a !== giver) for (const b of targets) connect(a, b, false);
  }
  for (const { id } of people) connect(giver, id, true);
  return (
    <svg
      className="rule-threads"
      aria-hidden="true"
      viewBox={`0 0 150 ${48 * people.length}`}
      preserveAspectRatio="none"
    >
      <defs>
        {["go", "stop"].map((type) => (
          <marker
            key={type}
            id={id + "-" + type}
            orient="auto"
            markerUnits="userSpaceOnUse"
            markerWidth="12"
            markerHeight="12"
            refX="2"
            refY="6"
          >
            <path
              d="M0 1 L11 6 L0 11 L2 6Z"
              fill={type === "stop" ? "#be3424" : "#147054"}
            />
          </marker>
        ))}
      </defs>
      {paths}
    </svg>
  );
}

export function RuleMap({
  people,
  edges,
  giver,
  onPick,
  both = false,
  onChange,
}) {
  const blocked = new Map();
  for (const [a, b] of edges) {
    if (!blocked.has(a)) blocked.set(a, new Set());
    blocked.get(a).add(b);
  }
  const selected = people.find((p) => p.id === giver);
  if (!selected) return null;
  return (
    <div className="rule-map" role="group" aria-label="Gifting rules graph">
      <div className="map-heading">
        <span>Giver</span>
        <span className="map-key">
          <i />
          Can draw <i />
          Blocked
        </span>
        <span>Recipient</span>
      </div>
      <div className="map-grid">
        <div className="map-column">
          {people.map(({ id, label, art }) => (
            <button
              type="button"
              className="map-node map-giver"
              key={id}
              aria-pressed={id === giver}
              aria-label={"Select giver " + label}
              title={label}
              onClick={() => onPick(id)}
            >
              <span>{label}</span>
              <img src={art} alt="" />
            </button>
          ))}
        </div>
        <div className="map-wires">
          <Threads people={people} blocked={blocked} giver={giver} />
        </div>
        <div className="map-column">
          {people.map(({ id, label, art }) => {
            const self = giver === id;
            const denied = !!blocked.get(giver)?.has(id);
            const remove = denied && (!both || blocked.get(id)?.has(giver));
            const description = self
              ? label + " can’t draw themselves"
              : selected.label +
                (denied ? " can’t draw " : " can draw ") +
                label;
            const action = both
              ? `${remove ? "Allow" : "Block"} both ways`
              : remove
                ? "Allow this draw"
                : "Block this draw";
            const caption =
              self || !onChange ? description : description + ". " + action;
            const contents = (
              <>
                <img src={art} alt="" />
                <span>{label}</span>
                <b aria-hidden="true">{self ? "–" : denied ? "×" : "✓"}</b>
              </>
            );
            const className =
              "map-node map-recipient " +
              (self ? "is-self" : denied ? "is-blocked" : "is-open");
            return onChange ? (
              <button
                key={id}
                type="button"
                className={className}
                title={caption}
                aria-label={caption}
                disabled={self}
                onClick={() =>
                  onChange(changePair(edges, giver, id, both, !remove))
                }
              >
                {contents}
              </button>
            ) : (
              <div
                key={id}
                className={className}
                title={caption}
                role="img"
                aria-label={caption}
              >
                {contents}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// A saved group's graph depends only on the public roster and exclusions.
// Keep the original indices when a player has dropped out.
export function GroupRules({ members, exclusions }) {
  const [from, setFrom] = useState(null);
  const active = members.filter((m) => m.active);
  const people = labelPlayers(
    active.map(({ idx, name }) => ({ id: idx, name })),
  );
  const ids = new Set(people.map((p) => p.id));
  const edges = exclusions.filter(([a, b]) => ids.has(a) && ids.has(b));
  if (!people.length) return null;
  return (
    <details className="group-rule-map">
      <summary>View gifting rules</summary>
      <p>
        Select a giver to see who the rules allow. These lines show
        possibilities only.
      </p>
      <RuleMap
        people={people}
        edges={edges}
        giver={ids.has(from) ? from : (edges[0]?.[0] ?? people[0].id)}
        onPick={setFrom}
      />
    </details>
  );
}
