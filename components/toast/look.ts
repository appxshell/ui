// Toast's look: floating notification card with semantic status icon, title, description,
// action slot and dismiss control, plus viewport stack container.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx } from "../core";

export type ToastPart =
  "card" | "starting" | "ending" | "swiping" | "icon" | "content" | "title" | "description" | "actions" | "close";
export type ToastTone = "neutral" | "info" | "success" | "warning" | "destructive";
export type ToastLookOptions = { translucent: boolean };

export function toastLook(part: ToastPart, o: ToastLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "card":
      return cx(
        "flex-row items-start gap-(--space-control-gap) p-(--space-container)",
        o.translucent
          ? "border-glass-rim overflow-hidden border-(length:--stroke-hairline)"
          : "bg-popover border-border border-(length:--stroke-hairline)",
        "rounded-(--radius-container)",
        cornerClass(c),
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
      return "text-(length:--text-label) leading-(--text-label--line-height) text-popover-foreground";
    case "description":
      return "text-pretty text-(length:--text-detail) leading-(--text-detail--line-height) text-muted-foreground";
    case "actions":
      return "flex-row items-center gap-(--space-part-gap)";
    case "close":
      return "rounded-full";
  }
}
