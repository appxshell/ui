// Spinner's look: circular progress ring rotating strictly behind `motion-safe:`.

import type { ResolvedControls } from "../../theme";
import { cx } from "../core";

export type SpinnerPart = "indicator";
export type SpinnerTone = "neutral" | "muted" | "accent";
export type SpinnerLookOptions = { tone: SpinnerTone };

const TONE: Record<SpinnerTone, string> = {
  neutral: "border-t-foreground",
  muted: "border-t-muted-foreground",
  accent: "border-t-primary-ink",
};

export function spinnerLook(part: SpinnerPart, o: SpinnerLookOptions, _c: ResolvedControls): string {
  switch (part) {
    case "indicator":
      return cx("border-line rounded-full border-(length:--stroke-control)", TONE[o.tone]);
  }
}
