import { Button } from "@salt-ds/core";
import { ArrowRightIcon } from "@salt-ds/icons";

export function JudgeButton({ label = "Enter as a judge", appearance = "solid" }) {
  return (
    <Button sentiment="accented" appearance={appearance} onClick={() => { location.hash = "#/app/judge"; }}>
      {label} <ArrowRightIcon aria-hidden />
    </Button>
  );
}
