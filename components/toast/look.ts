// Toast's look: floating notification card with semantic status icon, title, description,
// action slot and dismiss control, plus viewport stack container.

import type { ResolvedControls } from "../../theme";
import { cx, FLOAT_SURFACE, FLOAT_TEXT, surfaceCornerClass } from "../core";

export type ToastPart =
  "card" | "starting" | "ending" | "swiping" | "icon" | "content" | "title" | "description" | "actions" | "close";
export type ToastTone = "neutral" | "info" | "success" | "warning" | "destructive";
export function toastLook(part: ToastPart, _o: Record<string, never>, c: ResolvedControls): string {
  switch (part) {
    case "card":
      return cx(
        "flex-row items-start gap-(--space-control-gap) p-(--space-container)",
        FLOAT_SURFACE,
        surfaceCornerClass(c, "container"),
      );
    case "starting":
      return "opacity-0 motion-safe:translate-y-2 motion-safe:scale-95";
    case "ending":
      return "opacity-0 motion-safe:scale-95";
    case "swiping":
      return "motion-safe:transition-none";
    case "icon":
      return "items-center justify-center pt-(--space-row-gap)";
    case "content":
      return "flex-1 gap-(--space-row-gap)";
    case "title":
      return FLOAT_TEXT.title;
    case "description":
      return FLOAT_TEXT.description;
    case "actions":
      return "flex-row items-center gap-(--space-part-gap)";
    case "close":
      return "rounded-full";
  }
}
