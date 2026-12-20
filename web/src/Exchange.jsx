import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { api } from "./api.js";
import GiftMailbox from "./GiftMailbox.jsx";
import ExchangeVillage from "./ExchangeVillage.jsx";
import PlayerSprite from "./PlayerSprite.jsx";
import DrawJourney from "./DrawJourney.jsx";
import { GroupRules } from "./RuleMap.jsx";

export function Pixel({ name, size = 28 }) {
  return (
    <img
      className="ex-icon"
      src={"/assets/pixel/" + name + ".svg"}
      alt=""
      width={size}
      height={size}
    />
  );
}
export const swapDate = (date) =>
  new Date(date + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export function Village({ title, label, drawn, busy, children }) {
  const reduced = useReducedMotion();
  return (
    <header className="exchange-hero">
      <ExchangeVillage drawn={drawn} busy={busy} reduced={reduced} />
      <div className="wrap">
        <div className="ex-overline">
          <Pixel name="snowflake" size={23} />
          {label}
        </div>
        <h1>{title}</h1>
        {children}
      </div>
    </header>
  );
}
function Seats({ group: g, switchSeat, busy }) {
  return (
    <section className="judge-seats">
      <div className="wrap">
        <div>
          <h2>Judge mode</h2>
          <p>Choose a player to switch Cognito accounts.</p>
        </div>
        <div className="seat-picker">
          {g.members.map((m) => (
            <button
              key={m.idx}
              disabled={busy}
              aria-pressed={m.isMe}
              onClick={() => switchSeat(m.idx)}
            >
              <PlayerSprite index={m.idx} active={m.isMe} size={52} />
              <span>
                <b>{m.name}</b>
                <small>
                  {m.isMe && "You · "}
                  {!m.active
                    ? "Out"
                    : m.email === g.organizer
                      ? "Organiser"
                      : "Player"}
                </small>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
function Wishlist({ g, save }) {
  const [value, setValue] = useState(g.me.wishlist.join("\n"));
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const wishlist = value
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);
    if (wishlist.length > 10 || wishlist.some((x) => x.length > 140))
      return setError("Use up to 10 lines, with 140 characters per line.");
    setBusy(true);
    try {
      const res = await api("PUT", "/groups/" + g.id + "/wishlist", {
        wishlist,
      });
      if (!res.ok) throw Error(res.data.error || "Couldn’t save your list.");
      setSaved(true);
      setValue(res.data.wishlist.join("\n"));
      save();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="ex-panel ex-wishes" onSubmit={submit}>
      <h2>
        <Pixel name="list" size={32} />
        <label htmlFor="wishes">My wishlist</label>
      </h2>
      <p>
        One gift idea per line. Whoever draws you will see it when they open
        their card.
      </p>
      <textarea
        id="wishes"
        rows={3}
        value={value}
        disabled={busy}
        onChange={(e) => {
          setValue(e.target.value);
          setSaved(false);
          setError("");
        }}
      />
      <button className="ex-button secondary" disabled={busy}>
        {busy ? "Saving…" : "Save wishlist"}
      </button>
      {saved && <span role="status"> Saved ✓</span>}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
function Share({ id }) {
  const [status, set] = useState("");
  const url = location.origin + location.pathname + "#/app/g/" + id;
  return (
    <div className="ex-invite">
      <p>
        Send this link to your group. Each friend signs in with the email you
        added.
      </p>
      <button
        className="ex-link"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            set("copied");
          } catch {
            set("manual");
          }
        }}
      >
        {status === "copied" ? "Link copied ✓" : "Copy invitation link"}
      </button>
      {status === "manual" && (
        <input
          aria-label="Invitation link"
          readOnly
          onFocus={(e) => e.target.select()}
          value={url}
        />
      )}
    </div>
  );
}

function Roster({ g, judge, action, disabled }) {
  const active = g.members.filter((m) => m.active);
  const repair = g.lastRepair;
  const [choice, choose] = useState(null);
  return (
    <section className="ex-panel ex-roster">
      <h2>
        <Pixel name="tree" size={34} />
        The gift circle <span>{active.length}</span>
      </h2>
      {g.isOrganizer && !judge && <Share id={g.id} />}
      <ul>
        {g.members.map((m) => (
          <li key={m.idx}>
            <PlayerSprite size={48} index={m.idx} active={m.isMe} />
            <div>
              <b>
                {m.name}
                {m.isMe && " (you)"}
              </b>
              <small>
                {!m.active
                  ? "Dropped out"
                  : (m.email === g.organizer ? "Organiser · " : "") +
                    (m.hasWishlist ? "Wishlist ready" : "No wishes yet")}
              </small>
              {!judge && g.isOrganizer && <small>{m.email}</small>}
            </div>
            {m.active && (
              <Pixel name={m.hasWishlist ? "letter" : "scarf"} size={26} />
            )}
          </li>
        ))}
      </ul>
      {repair && (
        <p className="repair" role="status">
          {repair.dropout} dropped out. {repair.changed}{" "}
          {repair.changed === 1 ? "card changed" : "cards changed"} by{" "}
          {repair.method === "splice"
            ? "reconnecting their neighbours"
            : "a local redraw"}
          . Lean checked the result. Open your card again.
        </p>
      )}
      <GroupRules members={g.members} exclusions={g.exclusions} />
      {g.isOrganizer && active.length > 3 && (
        <details className="ex-manage">
          <summary>Someone dropped out?</summary>
          <p>
            {g.status === "drawn"
              ? "Sorted will try to repair the draw and verify it again. Ask everyone to reopen their cards."
              : "They’ll sit out this draw."}
          </p>
          {active.map((m) => (
            <button
              className="ex-link"
              key={m.idx}
              disabled={disabled}
              onClick={() => choose(m)}
            >
              Remove {m.name}
            </button>
          ))}
          {choice && (
            <div className="ex-confirm">
              <p>
                Remove <b>{choice.name}</b> from the exchange? This can’t be
                undone.
              </p>
              <button
                className="ex-button"
                disabled={disabled}
                onClick={() => {
                  action("dropout", { member: choice.idx });
                  choose(null);
                }}
              >
                Confirm removal
              </button>
              <button className="ex-link" onClick={() => choose(null)}>
                Cancel
              </button>
            </div>
          )}
        </details>
      )}
    </section>
  );
}

function Envelope({
  g,
  judge,
  me,
  busy,
  action,
  card,
  close,
  peek,
  working,
  switchSeat,
}) {
  const open = g.status === "drawn";
  const stuck = g.impossible;
  const host = g.isOrganizer;
  const otherPlayers = g.members.filter((m) => m.active && !m.isMe);
  const [target, setTarget] = useState(null);
  const next = otherPlayers.find((m) => m.idx === target) || otherPlayers[0];
  const state = busy
    ? "running"
    : card
      ? "open"
      : open && me
        ? "sealed"
        : "waiting";
  const canDraw = !open && host && !busy && !stuck;
  const title = busy
    ? "Santa’s sorting the mail…"
    : stuck
      ? "We need more recipients."
      : canDraw
        ? "Ready to draw?"
        : !open
          ? "Waiting for the organiser"
          : card
            ? "You’re giving to"
            : me
              ? "Your card is here!"
              : "The cards are sealed.";
  return (
    <section className="ex-panel ex-mail">
      <div className="ex-mail-main">
        <div className="postbox">
          <GiftMailbox state={state} />
        </div>
        <div>
          <div className="ex-overline">
            {busy
              ? "AWS Step Functions"
              : !open
                ? "01 / The draw"
                : card
                  ? "Your private card"
                  : me
                    ? "02 / Special delivery"
                    : "Draw complete"}
          </div>
          <h2>{title}</h2>
          {busy ? (
            <p>
              Follow the steps below. We’ll let you know when your cards are
              sealed.
            </p>
          ) : stuck ? (
            <p>
              {stuck.givers.join(", ")} can only give to{" "}
              {stuck.recipients.join(", ") || "nobody"}. Start a new group with
              fewer restrictions.
            </p>
          ) : canDraw ? (
            <>
              <p>
                Everyone gets one name. Lean checks the rules, then AWS KMS
                seals each card.
              </p>
              <button
                className="ex-button"
                disabled={!!working}
                onClick={() => action("draw")}
              >
                <Pixel name="gift" size={26} /> Run the draw
              </button>
            </>
          ) : !open ? (
            <p>
              {judge
                ? "Switch to the organiser to run the draw."
                : "Add your wishes below. This page updates when the organiser draws names."}
            </p>
          ) : !me ? (
            <p>
              {host
                ? "Everyone playing can now open their own card."
                : "You’re sitting out this exchange."}
            </p>
          ) : card ? (
            <>
              <strong className="ex-recipient">{card.recipient.name}</strong>
              {card.recipient.wishlist.length ? (
                <ul>
                  {card.recipient.wishlist.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              ) : (
                <p>They haven’t added any wishes yet.</p>
              )}
              <button className="ex-link" onClick={close}>
                Hide my card
              </button>
              {card.cedar?.decision && (
                <small>Verified Permissions · {card.cedar.decision}</small>
              )}
            </>
          ) : (
            <>
              <p>
                Only your account can open this envelope. Keep the name a
                secret.
              </p>
              <button
                className="ex-button"
                disabled={!!working}
                onClick={() => action("assignment")}
              >
                <Pixel name="letter" />
                {working === "assignment" ? "Opening…" : "Open my card"}
              </button>
            </>
          )}
        </div>
      </div>
      {open && !busy && judge && next && (
        <div className="ex-privacy">
          <Pixel name="aws/lock" size={44} />
          <div>
            {!peek ? (
              <>
                <b>03 / Can you peek at a different card?</b>
                <p>
                  Try requesting another player’s envelope with your current
                  account.
                </p>
                <select
                  aria-label="Whose card to request"
                  value={next.idx}
                  disabled={!!working}
                  onChange={(event) => setTarget(Number(event.target.value))}
                >
                  {otherPlayers.map((m) => (
                    <option key={m.idx} value={m.idx}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <button
                  className="ex-link"
                  disabled={!!working}
                  onClick={() => action("peek", next.idx)}
                >
                  Try to peek →
                </button>
              </>
            ) : (
              <>
                <b>403 · Cedar denied the peek</b>
                <p role="status">
                  Amazon Verified Permissions kept {next.name}’s card private.
                  Only the giver can read it.
                </p>
                {peek.policies?.length > 0 && (
                  <small>Policy · {peek.policies.join(", ")}</small>
                )}
                <button
                  className="ex-link"
                  onClick={() => switchSeat(next.idx)}
                >
                  Switch to {next.name}’s seat →
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default function Exchange({ id, judge, party, switchSeat }) {
  const [g, setGroup] = useState(null);
  const [error, setError] = useState("");
  const [working, setWorking] = useState("");
  const [opened, setOpened] = useState(null);
  const [denial, setDenial] = useState(null);
  const pending = useRef(null);
  const guide = useRef(null);
  const reduced = useReducedMotion();
  const [replayId, setReplayId] = useState(null);
  const url = "/groups/" + encodeURIComponent(id);
  const drawing = working === "draw" || g?.drawTrace?.status === "running";
  const reload = useCallback(async () => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    try {
      const r = await api("GET", url, undefined, { signal: controller.signal });
      if (controller.signal.aborted) return;
      if (!r.ok) {
        if ([401, 403, 404].includes(r.status)) setGroup(null);
        throw Error(r.data.error || "Couldn’t load the group.");
      }
      setGroup(r.data);
    } catch (e) {
      if (!controller.signal.aborted) setError(e.message);
    }
  }, [url]);
  useEffect(() => {
    let timeout,
      stopped = false;
    async function poll() {
      if (!document.hidden) await reload();
      if (!stopped) timeout = setTimeout(poll, drawing ? 450 : 15000);
    }
    const resume = () => {
      if (!document.hidden) reload();
      else setOpened(null);
    };
    poll();
    document.addEventListener("visibilitychange", resume);
    return () => {
      stopped = true;
      clearTimeout(timeout);
      pending.current?.abort();
      document.removeEventListener("visibilitychange", resume);
    };
  }, [reload, drawing]);

  const revision = g?.commitment + "/" + g?.lastRepair?.at;
  async function action(kind, arg) {
    if (working) return;
    setWorking(kind);
    if (kind === "draw") {
      setReplayId(null);
      guide.current?.scrollIntoView({
        block: "start",
        behavior: reduced ? "instant" : "smooth",
      });
    }
    setError("");
    if (kind !== "peek") setOpened(null);
    const read = kind === "assignment" || kind === "peek";
    try {
      const r = await api(
        read ? "GET" : "POST",
        url + "/" + (kind === "peek" ? "assignment/" + arg : kind),
        read ? undefined : arg,
      );
      if (kind === "peek") {
        if (r.status === 403 && r.data.decision === "DENY")
          setDenial({ revision, policies: r.data.determiningPolicies });
        else
          throw Error(
            "Couldn’t confirm the privacy check. No card was displayed.",
          );
      } else {
        if (!r.ok)
          throw Error(
            r.data.error ||
              "The request stopped. Check the group before trying again.",
          );
        if (read) setOpened({ revision, card: r.data });
        else if (kind === "draw" && r.data.status === "drawn") {
          if (judge && !reduced) setReplayId(r.data.drawTrace?.id);
          party();
        }
      }
    } catch (e) {
      setError(e.message);
    } finally {
      if (!read) await reload();
      setWorking("");
    }
  }

  if (!g)
    return (
      <div className="wrap ex-loading">
        <Pixel name="letter" size={70} />
        {error ? (
          <>
            <p role="alert">{error}</p>
            <p>Use the email address the organiser added.</p>
            <button className="ex-link" onClick={reload}>
              Try again
            </button>
          </>
        ) : (
          <p role="status">Fetching your group…</p>
        )}
      </div>
    );
  const me = g.members.find((m) => m.isMe && m.active);
  const drawn = g.status === "drawn";
  return (
    <div className="exchange">
      <Village
        title={g.name}
        label={
          g.isOrganizer
            ? "You’re the organiser"
            : me
              ? "You’re playing"
              : "You’re sitting out"
        }
        drawn={drawn}
        busy={drawing}
      >
        <div className="ex-date">
          <Pixel name="gift" />
          {g.currency === "INR" ? "₹" : g.currency + " "}
          {g.budget} per gift <Pixel name="bell" />
          {swapDate(g.exchangeDate)}
        </div>
      </Village>
      {judge && <Seats group={g} switchSeat={switchSeat} busy={!!working} />}
      <div className="wrap exchange-body">
        {error && (
          <div className="ex-error" role="alert">
            {error}{" "}
            <button className="ex-link" onClick={() => setError("")}>
              Dismiss
            </button>
          </div>
        )}
        <div className="ex-column" ref={guide}>
          <Envelope
            g={g}
            me={me}
            judge={judge}
            busy={drawing}
            working={working}
            action={action}
            switchSeat={switchSeat}
            card={me && opened?.revision === revision && opened.card}
            close={() => setOpened(null)}
            peek={denial?.revision === revision ? denial : null}
          />
          <DrawJourney
            key={g.drawTrace?.id || "pending"}
            group={g}
            replayOnFinish={!!replayId && replayId === g.drawTrace?.id}
            sending={working === "draw"}
          />
          {g.commitment && (
            <section className="ex-panel fingerprint">
              <h2>
                <Pixel name="aws/check" />
                Draw fingerprint
              </h2>
              <p>
                A fresh draw produces a different SHA-256 fingerprint. Save this
                one to compare later.
                {g.lastRepair &&
                  " This fingerprint belongs to the original draw, before the repair."}
              </p>
              <code>{g.commitment}</code>
              {g.isOrganizer && (
                <details>
                  <summary>Run a fresh draw</summary>
                  <p>
                    This replaces all current cards. Tell everyone to open their
                    new card afterwards.
                  </p>
                  <button
                    className="ex-button"
                    disabled={!!working || drawing}
                    onClick={() => action("draw")}
                  >
                    Replace all cards
                  </button>
                </details>
              )}
            </section>
          )}
        </div>
        <div className="ex-column">
          <Roster
            g={g}
            judge={judge}
            action={action}
            disabled={!!working || drawing}
          />
          {me && <Wishlist g={g} save={reload} />}
        </div>
      </div>
    </div>
  );
}
