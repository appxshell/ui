// Progress's look: heading row, quiet track, and semantic-tone fill bar from tokens.

import type { ResolvedControls } from "../../theme";
import { cx, TYPE } from "../core";

export type ProgressPart =
  "root" | "header" | "label" | "value" | "barWrap" | "dualOverlay" | "container" | "track" | "fill";
export type ProgressTone = "accent" | "info" | "success" | "warning" | "destructive";
export type ProgressLookOptions = {
  tone: ProgressTone;
};

const TONE_FILL: Record<ProgressTone, string> = {
  accent: "bg-primary",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
};

export function progressLook(part: ProgressPart, o: ProgressLookOptions, _c: ResolvedControls): string {
  switch (part) {
    case "root":
      return "w-full gap-(--space-part-gap)";
    case "header":
      return "w-full flex-row items-center justify-between gap-(--space-control-gap)";
    case "label":
      return cx("text-foreground flex-1", TYPE.detail);
    case "value":
      return cx("text-muted-foreground text-end tabular-nums", TYPE.detail);
    case "barWrap":
      // Mirrored as a whole, so the bar still fills and sweeps from the start.
      return "relative w-full rtl:-scale-x-100";
    case "dualOverlay":
      return "pointer-events-none absolute inset-x-0 top-0 overflow-hidden rounded-full";
    case "container":
      return "w-full gap-(--space-part-gap)";
    case "track":
      return "w-full overflow-hidden rounded-full bg-groove";
    case "fill":
      return cx("h-full rounded-full", TONE_FILL[o.tone]);
  }
}
