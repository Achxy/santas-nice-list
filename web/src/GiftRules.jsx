import { useId, useState } from "react";
import { Button } from "@salt-ds/core";
import {
  ListIcon,
  WorkflowIcon,
  AddIcon,
  ArrowRightIcon,
  ChevronDownIcon,
  CloseSmallIcon,
  SwapIcon,
} from "@salt-ds/icons";
import { RuleMap, labelPlayers } from "./RuleMap.jsx";
import { changePair } from "./exchange.js";
import "./gift-rules.css";
export { default as LeanPreview } from "./LeanPreview.jsx";

function Person({ label, people, value, onPick, exclude }) {
  return (
    <label className="gift-person">
      <span>{label}</span>
      <select
        value={value}
        onChange={(event) => onPick(people[event.target.selectedIndex].id)}
      >
        {people.map(({ id, label }) => (
          <option key={id} value={id} disabled={id === exclude}>
            {label}
          </option>
        ))}
      </select>
      <ChevronDownIcon aria-hidden />
    </label>
  );
}

export default function GiftRules({ roster, exclusions, onChange, starter }) {
  const radioId = useId();
  const [both, setBoth] = useState(false);
  const [mapView, setMapView] = useState(true);
  const [[first, second], setPair] = useState([]);
  const people = labelPlayers(roster);
  const index = new Map(people.map(({ id }, i) => [id, i]));
  const a = index.has(first) ? first : people[0]?.id;
  const b =
    index.has(second) && second !== a
      ? second
      : people.find((p) => p.id !== a)?.id;
  if (a == null || b == null) return null;

  const name = (id) => people[index.get(id)].label;
  const edges = exclusions.filter(
    ([x, y]) => index.has(x) && index.has(y) && x !== y,
  );
  const has = (x, y) => edges.some(([from, to]) => from === x && to === y);
  const adding = !has(a, b) || (both && !has(b, a));
  const describe = (x, y, mutual) =>
    mutual
      ? `${name(x)} and ${name(y)} can’t draw each other`
      : `${name(x)} can’t draw ${name(y)}`;

  return (
    <div className="gift-rules">
      <div className="rule-controls">
        <div
          className="gift-direction"
          role="radiogroup"
          aria-label="Rule direction"
        >
          {[false, true].map((mutual) => (
            <label key={String(mutual)}>
              <input
                type="radio"
                name={radioId}
                checked={both === mutual}
                onChange={() => setBoth(mutual)}
              />
              <span>
                {mutual ? (
                  <SwapIcon aria-hidden />
                ) : (
                  <ArrowRightIcon aria-hidden />
                )}
                {mutual ? "Both ways" : "One way"}
              </span>
            </label>
          ))}
        </div>
        <div className="rule-view" role="group" aria-label="Rule view">
          <button
            type="button"
            aria-pressed={mapView}
            onClick={() => setMapView(true)}
          >
            <WorkflowIcon aria-hidden />
            Map
          </button>
          <button
            type="button"
            aria-pressed={!mapView}
            onClick={() => setMapView(false)}
          >
            <ListIcon aria-hidden />
            Names
          </button>
        </div>
      </div>
      {mapView ? (
        <>
          <p className="rule-instruction">
            Pick a giver on the left. Tap a recipient to block or allow{" "}
            {both ? "both directions" : "that direction"}.
          </p>
          <RuleMap
            people={people}
            edges={edges}
            giver={a}
            onPick={(id) => setPair([id, id === b ? a : b])}
            both={both}
            onChange={onChange}
          />
        </>
      ) : (
        <>
          <div className="gift-pair">
            <Person
              label="Giver"
              people={people}
              value={a}
              onPick={(id) => setPair([id, id === b ? a : b])}
            />
            <button
              type="button"
              aria-label="Swap giver and recipient"
              title="Swap names"
              onClick={() => setPair([b, a])}
            >
              <SwapIcon aria-hidden />
            </button>
            <Person
              label="Can’t draw"
              people={people}
              value={b}
              exclude={a}
              onPick={(id) => setPair([a, id])}
            />
          </div>
          <div className="gift-action">
            <span aria-live="polite">{describe(a, b, both)}.</span>
            <Button
              type="button"
              appearance="bordered"
              onClick={() => onChange(changePair(edges, a, b, both, adding))}
            >
              {adding ? (
                <>
                  <AddIcon aria-hidden /> Add rule
                </>
              ) : (
                <>
                  <CloseSmallIcon aria-hidden /> Remove rule
                </>
              )}
            </Button>
          </div>
        </>
      )}
      {edges.length > 0 && (
        <>
          <div className="rule-saved">
            <strong>
              {starter ? "Starter rule · optional" : "Blocked pairings"}
            </strong>
            <button type="button" onClick={() => onChange([])}>
              Clear all rules
            </button>
          </div>
          <ul className="gift-exclusions" aria-label="Saved rules">
            {edges.map(([x, y]) => {
              const mutual = has(y, x);
              if (mutual && index.get(x) > index.get(y)) return null;
              const rule = describe(x, y, mutual);
              const remove = () =>
                onChange(changePair(edges, x, y, mutual, false));
              return (
                <li key={`${index.get(x)}-${index.get(y)}`}>
                  {mutual ? (
                    <SwapIcon aria-hidden />
                  ) : (
                    <ArrowRightIcon aria-hidden />
                  )}
                  <span>{rule}</span>
                  <button
                    type="button"
                    aria-label={`Remove rule. ${rule}`}
                    onClick={remove}
                  >
                    <CloseSmallIcon aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
