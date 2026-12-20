import "@salt-ds/theme/index.css";
import "@salt-ds/theme/css/theme-next.css";
import "./fonts.css";
import "./styles.css";
import { createRoot } from "react-dom/client";
import { createContext, lazy, Suspense, useContext, useEffect, useState } from "react";
import { SaltProviderNext } from "@salt-ds/core";
import Landing from "./Landing.jsx";
const AppShell = lazy(() => import("./AppShell.jsx"));
const Tech = lazy(() => import("./Tech.jsx"));

// J.P. Morgan's Salt design system (Apache-2.0), "next" theme with open fonts only.
const ModeCtx = createContext(["light", () => {}]);
export const useMode = () => useContext(ModeCtx);

function useHash() {
  const [h, setH] = useState(location.hash);
  useEffect(() => {
    const on = () => { setH(location.hash); if (!location.hash.startsWith("#s-")) window.scrollTo(0, 0); };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return h;
}

function Root() {
  const h = useHash();
  const [mode, setMode] = useState(localStorage.getItem("sorted.mode2") || "dark");
  useEffect(() => { localStorage.setItem("sorted.mode2", mode); document.documentElement.dataset.mode = mode; }, [mode]);
  return (
    <SaltProviderNext mode={mode} accent="teal" corner="rounded" headingFont="Open Sans" actionFont="Open Sans" density={h.startsWith("#/app") ? "medium" : "low"}>
      <ModeCtx.Provider value={[mode, setMode]}>
        <Suspense fallback={<div className="route-wait" />}>{h.startsWith("#/app") ? <AppShell hash={h} /> : h.startsWith("#/tech") ? <Tech hash={h} /> : <Landing />}</Suspense>
      </ModeCtx.Provider>
    </SaltProviderNext>
  );
}
// Wait (briefly) for the preloaded fonts so text never jumps from a fallback face to the real one.
const fontsReady = Promise.race([
  Promise.all(['800 1em "Open Sans"', '400 1em "Open Sans"', '400 1em "Homemade Apple"', '800 1em "Bricolage Grotesque Variable"'].map((f) => document.fonts.load(f))),
  new Promise((r) => setTimeout(r, 1200)),
]);
fontsReady.finally(() => createRoot(document.getElementById("root")).render(<Root />));
