import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Button, Checkbox } from "@salt-ds/core";
import { ArrowRightIcon, RefreshIcon } from "@salt-ds/icons";
import { api, demoLogin, judgeSession as currentSession } from "./api.js";
import PixelWorkshop from "./PixelWorkshop.jsx";
import { checklist } from "./checklist.js";
import GiftRules from "./GiftRules.jsx";
import { prepareExchange } from "./exchange.js";
import { shuffle } from "./santa.js";
import "./onboarding.css";
import "./north-pole.css";
import "./pixel-workshop.css";

const steps = [
  ["Start", "Dear Santa,", "letter"],
  ["People", "Who’s in the bowl?", "snowman"],
  ["Rules", "Who can draw whom?", "bell"],
  ["Gifts", "Under the tree…", "gift"],
  ["Review", "Check it twice.", "list"],
];
const names = [
  "Kavya",
  "Anirudh",
  "Amal",
  "Sara",
  "Nikhil",
  "Tara",
  "Dev",
  "Ira",
  "Nora",
  "Ravi",
  "Akash",
  "Maya",
  "Jia",
  "Arya",
  "Zoya",
  "Rehan",
];
const wishes = [
  "A sketchbook",
  "Filter coffee",
  "A film camera roll",
  "Woolly socks",
  "A box of truffles",
  "A new paperback",
  "A tiny terrarium",
  "A travel mug",
  "A jigsaw puzzle",
  "A tea sampler",
  "A fountain pen",
  "A puzzle book",
];
const nextChristmas = () => {
  const today = new Date();
  return (
    today.getFullYear() +
    Number(today.getMonth() === 11 && today.getDate() > 25) +
    "-12-25"
  );
};
const money = (amount) => "₹" + Number(amount).toLocaleString("en-IN");
const day = (date) =>
  date
    ? new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Choose a date";
function examples(avoid = "") {
  const ideas = shuffle([...wishes]);
  return shuffle(names.filter((n) => n.toLowerCase() !== avoid.toLowerCase()))
    .slice(0, 4)
    .map((name, i) => ({
      id: "guest-" + i,
      name,
      wish: ideas[i],
      email: "seat" + (i + 2) + "@demo.invalid",
    }));
}

export default function NewGroup({ judge, session, login, onSession, party }) {
  const [step, setStep] = useState(0);
  const [writing, setWriting] = useState(null);
  const [direction, setDirection] = useState(1);
  const [me, setMe] = useState("");
  const [edit, setEdit] = useState({ field: null, seen: {} });
  const [name, setName] = useState("");
  const [plays, setPlays] = useState(true);
  const [people, setPeople] = useState(() =>
    judge
      ? examples()
      : Array.from({ length: 2 }, (_, i) => ({
          id: "guest-" + i,
          name: "",
          email: "",
        })),
  );
  const [wish, setWish] = useState(judge ? "Gingerbread cookies" : "");
  const [budget, setBudget] = useState(judge ? "800" : "");
  const [date, setDate] = useState(() => (judge ? nextChristmas() : ""));
  const [savedRules, setRules] = useState(null);
  const [starter, setStarter] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [attempted, setAttempted] = useState(false);
  const counter = useRef(4);
  const heading = useRef(null);
  const reduced = useReducedMotion();
  const count = people.length + Number(plays);
  const host = {
    id: "host",
    name: me,
    email: judge ? "host@demo.invalid" : session?.email || "",
    wish,
  };
  const {
    roster,
    rules,
    edges,
    stuck,
    error: rosterError,
  } = prepareExchange({
    organizer: host,
    plays,
    people,
    exclusions: savedRules,
  });
  const title =
    name.trim() || (me.trim() ? me.trim() + "’s Secret Santa" : "Secret Santa");
  const label = (i) => roster[i].name;
  const introError = !me.trim() ? "What should Santa call you?" : "";
  const personError =
    rosterError ||
    (judge && new Set(roster.map((p) => p.name.toLowerCase())).size < count
      ? "Give each seat a different name."
      : "");
  const giftError =
    !Number.isSafeInteger(Number(budget)) || Number(budget) < 1
      ? "Enter a positive whole-rupee budget."
      : !/^\d{4}-\d{2}-\d{2}$/.test(date)
        ? "Pick your gift exchange date."
        : "";
  const issues = [
    introError,
    personError,
    stuck ? "Remove a rule to make the draw possible." : "",
    giftError,
  ];
  const issue = issues[step] || (step === 4 && issues.find(Boolean));
  const note = [
    me.trim() && !me.includes("@")
      ? `Got it, ${me.trim()}! ${count} names on my list.`
      : "Tell me who’s coming!",
    `${roster.filter((p) => p.name).length} of ${count} names written down.`,
    stuck
      ? "Oh dear, we’re short on matches!"
      : edges.length
        ? "I can still match everyone!"
        : "No one draws their own name.",
    giftError
      ? "When shall I bring the sleigh?"
      : `${money(budget)} each on ${day(date)}.`,
    personError
      ? "Check the guest list again."
      : `All wrapped up for ${count}!`,
  ][step];

  function mark(field, offset = null, instant = true) {
    setEdit((prev) => ({
      field,
      offset,
      instant,
      seen: field ? { ...prev.seen, [field]: true } : prev.seen,
    }));
  }
  function track(event) {
    const input = event.target;
    const field = input.dataset.lean;
    if (!field || !["text", "date"].includes(input.type)) return;
    if (event.type === "select" && !input.value) return;
    const caret =
      input.selectionDirection === "backward"
        ? input.selectionStart
        : input.selectionEnd;
    mark(field, caret, event.type !== "focus");
  }

  function remove(id) {
    mark("count", null, false);
    setPeople((ps) => ps.filter((p) => p.id !== id));
    setRules((rs) => rs?.filter((pair) => !pair.includes(id)) ?? null);
  }
  function add() {
    mark("count", null, false);
    if (judge) {
      const existing = new Set(roster.map((p) => p.name.toLowerCase()));
      const suggestion =
        examples(me).find((p) => !existing.has(p.name.toLowerCase())) ??
        examples(me)[0];
      const id = "guest-" + counter.current++;
      setPeople([
        ...people,
        { ...suggestion, id, email: id + "@demo.invalid" },
      ]);
    } else
      setPeople([
        ...people,
        { id: "guest-" + counter.current++, name: "", email: "" },
      ]);
  }
  function update(id, key, value) {
    if (id === "host") {
      if (key === "name") setMe(value);
      else setWish(value);
    } else
      setPeople(people.map((p) => (p.id === id ? { ...p, [key]: value } : p)));
  }
  function jump(to) {
    if (busy || to === step) return;
    // Bind the example to participant IDs once the roster is confirmed.
    if (to === 2 && savedRules === null) setRules(rules);
    mark(["host", "roster", "edges", "budget", "review"][to], null, false);
    setDirection(to > step ? 1 : -1);
    setStep(to);
    setWriting(null);
    setAttempted(false);
    setError("");
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
  }
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setAttempted(true);
    if (issue) return;
    if (step < 4) return jump(step + 1);
    if (!judge && !session) return;
    setBusy(true);
    setError("");
    try {
      const details = {
        name: title,
        budget: Number(budget),
        exchangeDate: date,
        exclusions: edges,
      };
      let id;
      if (judge) {
        id = await demoLogin({
          ...details,
          participants: roster.map((p) => ({
            name: p.name,
            wish: p.wish.trim() ? [p.wish.trim()] : [],
          })),
        });
        onSession(currentSession());
      } else {
        const response = await api("POST", "/groups", {
          ...details,
          organizerPlays: plays,
          organizerName: me.trim(),
          members: roster
            .filter((p) => p.id !== "host")
            .map(({ name, email }) => ({ name, email })),
        });
        if (!response.ok)
          throw new Error(response.data.error || "Could not create the group.");
        id = response.data.id;
      }
      party();
      location.hash = "#/app/g/" + id;
    } catch (ex) {
      setBusy(false);
      setError(ex.message);
    }
  }

  const needsLogin = step === 4 && !judge && !session;
  return (
    <div className="setup">
      <PixelWorkshop
        step={step}
        note={note}
        blocked={!!stuck}
        reduced={reduced}
        preview={{
          step,
          edit,
          me,
          name,
          plays,
          judge,
          reduced,
          players: (plays ? [host, ...people] : people).map(
            ({ id, name, wish }) => ({ id, name, wish }),
          ),
          edges,
          stuck,
          budget,
          date,
        }}
        board={Array.from(
          writing ??
            [
              me.includes("@") ? "Dear Santa" : me.trim() || "Dear Santa",
              count + " players",
              stuck
                ? "Try again!"
                : edges.length + (edges.length === 1 ? " block" : " blocks"),
              giftError ? "Gifts?" : money(budget),
              "Ready!",
            ][step],
        )
          .slice(0, 16)
          .join("")}
        slots={checklist({
          step,
          judge,
          me,
          name,
          count,
          plays,
          people,
          host,
          edges,
          stuck,
          budget,
          date,
          giftError,
        })}
      />
      <div className="setup-content">
        <nav aria-label="Exchange setup" className="setup-progress">
          {steps.map(([text], i) => (
            <button
              key={text}
              type="button"
              disabled={i > step || busy}
              aria-current={step === i ? "step" : undefined}
              className={i <= step ? "reached" : ""}
              onClick={() => jump(i)}
            >
              <img src={`/assets/pixel/${steps[i][2]}.svg`} alt="" />
              {text}
            </button>
          ))}
        </nav>
        <div className="setup-kicker">
          {judge ? "Judge mode" : "New exchange"} · Step {step + 1} of 5
        </div>
        <h1 ref={heading} tabIndex="-1">
          {steps[step][1]}
        </h1>
        <form
          onSubmit={submit}
          noValidate
          onFocus={track}
          onSelect={track}
          onChangeCapture={track}
          onInput={(event) => {
            const field = event.target;
            // Keep contact details off the board, even when typed into a name field.
            if (step < 2 && field instanceof HTMLInputElement) {
              setWriting(
                field.type === "text" && !field.value.includes("@")
                  ? field.value
                  : null,
              );
            }
            if (field.type === "date") setWriting(field.value);
          }}
          onClick={(event) => {
            if (event.target.closest("button")) setWriting(null);
          }}
        >
          <motion.div
            key={step}
            className="setup-fields"
            initial={reduced ? false : { opacity: 0, x: direction * 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.26, ease: "easeOut" }}
          >
            {step === 0 && (
              <>
                <p>
                  {judge
                    ? "I’m hosting Secret Santa for 3–5 friends. Let me play every part, no sign-up needed!"
                    : "I’m getting my friends together for Secret Santa. Everyone draws one name and gives one gift."}
                </p>
                <label>
                  Your name
                  <input
                    data-lean="host"
                    value={me}
                    maxLength={60}
                    autoComplete="given-name"
                    placeholder={
                      judge ? "What do friends call you?" : undefined
                    }
                    onChange={(e) => setMe(e.target.value)}
                  />
                </label>
                <label>
                  <span>
                    Exchange name <small>(optional)</small>
                  </span>
                  <input
                    data-lean="title"
                    aria-label="Exchange name"
                    value={name}
                    maxLength={80}
                    placeholder={judge ? title : undefined}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <div className="setup-count">
                  <div>
                    <strong>How many players?</strong>
                    <small>
                      {plays ? "Including you" : "You’re organising only"}
                    </small>
                  </div>
                  <div>
                    <button
                      type="button"
                      disabled={count <= 3}
                      aria-label="Remove one player"
                      onClick={() => remove(people.at(-1).id)}
                    >
                      −
                    </button>
                    <output aria-label="Players">{count}</output>
                    <button
                      type="button"
                      disabled={judge && count >= 5}
                      aria-label="Add one player"
                      onClick={add}
                    >
                      +
                    </button>
                  </div>
                </div>
                {!judge && (
                  <Checkbox
                    label="I’m playing too"
                    checked={plays}
                    onChange={() => {
                      if (plays && count === 3) add();
                      mark("plays", null, false);
                      setPlays(!plays);
                      setRules(
                        (rs) =>
                          rs?.filter((pair) => !pair.includes("host")) ?? null,
                      );
                    }}
                  />
                )}
              </>
            )}
            {step === 1 && (
              <>
                <p>
                  {judge
                    ? "Give each seat a name and a wish. Use nicknames and skip personal details."
                    : "Use the email each friend will sign in with. Share the site link with them once you’re done."}
                </p>
                {judge && (
                  <button
                    type="button"
                    className="shuffle-cast"
                    onClick={() => {
                      mark("roster");
                      setPeople(examples(me).slice(0, people.length));
                      if (savedRules !== null) setRules([]);
                    }}
                  >
                    <RefreshIcon aria-hidden /> Shuffle names and wishes
                    {savedRules?.length ? " and clear rules" : ""}
                  </button>
                )}
                <div className="setup-roster">
                  <div className="setup-row setup-labels">
                    <span />
                    <span>Name</span>
                    <span>{judge ? "Gift idea" : "Email"}</span>
                  </div>
                  {(judge ? [host, ...people] : people).map((p, i) => {
                    const { id } = p;
                    return (
                      <div className="setup-row" key={id}>
                        <span className="seat-number">
                          {id === "host" ? "You" : i + 1}
                        </span>
                        <label className="roster-control">
                          <span>Name</span>
                          <input
                            data-lean={"name-" + id}
                            aria-label={`Player ${i + 1} name`}
                            maxLength={60}
                            value={p.name}
                            onChange={(e) => update(id, "name", e.target.value)}
                          />
                        </label>
                        <label className="roster-control">
                          <span>{judge ? "Gift idea" : "Email"}</span>
                          {judge ? (
                            <input
                              data-lean={"wish-" + id}
                              aria-label={`Player ${i + 1} wish`}
                              maxLength={100}
                              value={p.wish}
                              placeholder="A surprise"
                              onChange={(e) =>
                                update(id, "wish", e.target.value)
                              }
                            />
                          ) : (
                            <input
                              aria-label={`Player ${i + 1} email`}
                              type="email"
                              value={p.email}
                              onChange={(e) =>
                                update(id, "email", e.target.value)
                              }
                            />
                          )}
                        </label>
                        {!judge && (
                          <button
                            type="button"
                            aria-label={`Remove player ${i + 1}`}
                            disabled={count <= 3}
                            onClick={() => remove(id)}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                {!judge && (
                  <Button type="button" appearance="bordered" onClick={add}>
                    Add a friend
                  </Button>
                )}
              </>
            )}
            {step === 2 && (
              <>
                <GiftRules
                  roster={roster}
                  exclusions={rules}
                  starter={starter}
                  onChange={(next) => {
                    mark("edges");
                    setRules(next);
                    setStarter(false);
                  }}
                />
                <div
                  role="status"
                  className={stuck ? "setup-error" : "setup-ok"}
                >
                  {stuck
                    ? `No draw is possible. ${stuck.givers.map(label).join(" and ")} can only draw ${stuck.recips.map(label).join(" or ") || "nobody"}. Remove a rule to continue.`
                    : edges.length
                      ? "✓ Everyone can give and receive a gift."
                      : "✓ No extra rules. Everyone can draw anyone except themselves."}
                </div>
              </>
            )}
            {step === 3 && (
              <>
                <p>Set a spending limit everyone can enjoy.</p>
                <label>
                  Budget per gift (₹)
                  <input
                    data-lean="budget"
                    inputMode="numeric"
                    value={budget}
                    onChange={(e) => {
                      setWriting(null);
                      setBudget(e.target.value.replace(/\D/g, ""));
                    }}
                  />
                </label>
                <div className="budget-options">
                  {["500", "800", "1000", "1500", "2000"].map((b) => (
                    <button
                      type="button"
                      key={b}
                      aria-pressed={budget === b}
                      onClick={() => {
                        mark("budget");
                        setBudget(b);
                      }}
                    >
                      {money(b)}
                    </button>
                  ))}
                </div>
                <label>
                  Gift exchange day
                  <input
                    data-lean="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </label>
              </>
            )}
            {step === 4 && (
              <>
                <div className="setup-summary">
                  <strong>{title}</strong>
                  <p>
                    {day(date)} · {money(budget)} each
                  </p>
                  <div>
                    {roster.map((p) => (
                      <span key={p.id}>{p.name}</span>
                    ))}
                  </div>
                  {edges.length ? (
                    edges.map(([a, b]) => (
                      <small key={a + "-" + b}>
                        {label(a)} can’t draw {label(b)}
                      </small>
                    ))
                  ) : (
                    <small>No extra rules</small>
                  )}
                </div>
                <p>
                  {judge
                    ? `We’ll create ${count} separate demo accounts. You’ll start as the organiser and can switch seats after the draw.`
                    : needsLogin
                      ? "Sign in to save your list. You’ll review it once more before creating the group."
                      : "You’ll run the draw from the group page. Everyone signs in to open their own card."}
                </p>
              </>
            )}
          </motion.div>
          {(error || ((attempted || step === 4) && issue && !stuck)) && (
            <p role="alert" className="setup-error">
              {error || issue}
              {step === 4 && personError && (
                <button
                  type="button"
                  className="lean-edit-people"
                  onClick={() => jump(1)}
                >
                  Edit players
                </button>
              )}
            </p>
          )}
          <div className="setup-nav">
            {step > 0 ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => jump(step - 1)}
              >
                ← Back
              </button>
            ) : (
              <a href={session ? "#/app" : "#"}>Cancel</a>
            )}
            {!needsLogin && (
              <button
                type="submit"
                disabled={
                  busy || (step === 2 && !!stuck) || (step === 4 && !!issue)
                }
              >
                {busy
                  ? "Wrapping up…"
                  : step < 4
                    ? "Next · " + steps[step + 1][0]
                    : judge
                      ? "Create judge group"
                      : "Create exchange"}{" "}
                <ArrowRightIcon aria-hidden />
              </button>
            )}
          </div>
        </form>
        {needsLogin && login(me.trim())}
      </div>
    </div>
  );
}
