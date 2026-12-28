// Progress's look: heading row, quiet track, and semantic-tone fill bar from tokens.

import type { ResolvedControls } from "../../theme";
import { cx } from "../core";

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
      return "flex-1 text-(length:--text-detail) leading-(--text-detail--line-height) text-foreground";
    case "value":
      return "text-end text-(length:--text-detail) leading-(--text-detail--line-height) font-mono tabular-nums text-muted-foreground";
    case "barWrap":
      return "relative w-full";
    case "dualOverlay":
      return "pointer-events-none absolute inset-x-0 top-0 overflow-hidden rounded-full";
    case "container":
      return "w-full gap-(--space-part-gap)";
    case "track":
      return "w-full overflow-hidden rounded-full bg-muted";
    case "fill":
      return cx("h-full rounded-full", TONE_FILL[o.tone]);
  }
}
