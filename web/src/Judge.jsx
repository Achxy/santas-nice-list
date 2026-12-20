import { useState } from "react";
import { Button, Spinner, StackLayout, Text } from "@salt-ds/core";
import { ArrowRightIcon } from "@salt-ds/icons";
import { demoLogin } from "./api.js";

export function JudgeButton({ label = "Enter as a judge", appearance = "solid", compact = false }) {
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const enter = async () => {
    setBusy(true); setErr("");
    try { const gid = await demoLogin(); location.hash = `#/app/g/${gid}`; location.reload(); }
    catch (x) { setErr(x.message); setBusy(false); }
  };
  return (
    <StackLayout gap={0.5} align="start">
      <Button sentiment="accented" appearance={appearance} onClick={enter} disabled={busy}>
        {busy ? <><Spinner size="small" aria-label="loading" /> {compact ? "Setting up…" : "Setting up five accounts…"}</> : <>{label} <ArrowRightIcon aria-hidden /></>}
      </Button>
      {err && <Text color="error" styleAs="label">{err}</Text>}
    </StackLayout>
  );
}

