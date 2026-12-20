import "@fontsource/open-sans/300.css";
import "@fontsource/open-sans/400.css";
import "@fontsource/open-sans/500.css";
import "@fontsource/open-sans/600.css";
import "@fontsource/open-sans/700.css";
import "@fontsource/open-sans/800.css";
import "@fontsource/pt-mono/400.css";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/homemade-apple";
import "@salt-ds/theme/index.css";
import "@salt-ds/theme/css/theme-next.css";
import "./styles.css";
import { createRoot } from "react-dom/client";
import { createContext, useContext, useEffect, useState } from "react";
import { SaltProviderNext } from "@salt-ds/core";
import Landing from "./Landing.jsx";
import AppShell from "./AppShell.jsx";
import Tech from "./Tech.jsx";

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
        {h.startsWith("#/app") ? <AppShell hash={h} /> : h.startsWith("#/tech") ? <Tech /> : <Landing />}
      </ModeCtx.Provider>
    </SaltProviderNext>
  );
}
createRoot(document.getElementById("root")).render(<Root />);
