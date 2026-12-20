import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/inter";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/caveat/500.css";
import "./styles.css";
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import Landing from "./Landing.jsx";
import AppShell from "./AppShell.jsx";

function useHash() {
  const [h, setH] = useState(location.hash);
  useEffect(() => {
    const on = () => { setH(location.hash); window.scrollTo(0, 0); };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return h;
}

function Root() {
  const h = useHash();
  return h.startsWith("#/app") ? <AppShell hash={h} /> : <Landing />;
}
createRoot(document.getElementById("root")).render(<Root />);
