import { useEffect, useReducer, useState } from "react";
import { Button } from "@salt-ds/core";
import confetti from "canvas-confetti";
import { api, demo, session, signOut, usePersona } from "./api.js";
import { ModeToggle } from "./Landing.jsx";
import { Brand } from "./Brand.jsx";
import Account from "./Account.jsx";
import NewGroup from "./NewGroup.jsx";
import Exchange, { Village, Pixel, swapDate } from "./Exchange.jsx";
import "./exchange-page.css";

function party() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  confetti({
    particleCount: 95,
    spread: 80,
    origin: { y: 0.6 },
    shapes: ["square"],
    colors: ["#eb4f53", "#ffd272", "#40c9aa", "#ffffff", "#ff9900"],
  });
}

function Top({ user, judge, refresh }) {
  function leave() {
    signOut();
    location.hash = judge ? "#" : "#/app";
    refresh();
  }
  return (
    <header className="topbar">
      <div className="wrap topbar-in">
        <Brand />
        <nav className="exchange-nav">
          {user && (
            <>
              <a href={judge ? "#/app/new" : "#/app"}>
                {judge ? "Start your own group" : "My groups"}
              </a>
              <span className="signed-name">{user.name || user.email}</span>
            </>
          )}
          <ModeToggle />
          {user && (
            <Button appearance="bordered" onClick={leave}>
              {judge ? "Exit judge mode" : "Sign out"}
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}

function Groups() {
  const [groups, setGroups] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    api("GET", "/me/groups", undefined, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error(r.data.error || "Please try again.");
        setGroups(r.data.groups);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      });
    return () => controller.abort();
  }, []);
  return (
    <div className="exchange">
      <Village title="My groups" label="Sorted • Secret Santa" />
      <div className="wrap group-list">
        <a className="ex-button" href="#/app/new">
          <Pixel name="gift" />
          Start your own group
        </a>
        {error ? (
          <p role="alert">{error}</p>
        ) : !groups ? (
          <p role="status">Collecting your invitations…</p>
        ) : !groups.length ? (
          <p>
            No invitations yet. If a friend added you, sign in with the email
            address they used.
          </p>
        ) : (
          groups.map((g) => (
            <a className="ex-panel" key={g.id} href={"#/app/g/" + g.id}>
              <Pixel name="letter" size={48} />
              <div>
                <strong>{g.name}</strong>
                <div>
                  {g.role} · {swapDate(g.exchangeDate)}
                </div>
              </div>
              <span>→</span>
            </a>
          ))
        )}
      </div>
    </div>
  );
}

export default function AppShell({ hash }) {
  const [, refresh] = useReducer((n) => n + 1, 0);
  useEffect(() => {
    addEventListener("santa:session", refresh);
    addEventListener("storage", refresh);
    return () => {
      removeEventListener("santa:session", refresh);
      removeEventListener("storage", refresh);
    };
  }, []);
  const [route, id] = hash.replace(/^#\/app\/?/, "").split("/");
  const user = route === "judge" ? null : session();
  const judge = route === "g" && !!id && demo()?.groupId === id;
  let view;
  if (route === "judge" || route === "new") {
    view = (
      <NewGroup
        key={route}
        judge={route === "judge"}
        session={user}
        party={party}
        login={(name) => <Account inline initialName={name} onDone={refresh} />}
        onSession={refresh}
      />
    );
  } else if (!user) view = <Account onDone={refresh} />;
  else if (route === "g" && id)
    view = (
      <Exchange
        key={id + user.email}
        id={id}
        judge={judge}
        party={party}
        switchSeat={(i) => {
          usePersona(i);
          refresh();
        }}
      />
    );
  else view = <Groups key={user.email} />;
  return (
    <div className="app">
      <Top user={user} judge={judge} refresh={refresh} />
      <main>{view}</main>
    </div>
  );
}
