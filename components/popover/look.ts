// Popover's look: anchored float panel reading popover surface, hairline edge, radius and header typography.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx } from "../core";

export type PopoverPart = "popup" | "header" | "title" | "description" | "body";

export type PopoverLookOptions = {
  translucent: boolean;
};

export function popoverLook(part: PopoverPart, o: PopoverLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "popup":
      return cx(
        "gap-(--space-control-gap) p-(--space-container)",
        o.translucent
          ? "border-glass-rim overflow-hidden border-(length:--stroke-hairline)"
          : "bg-popover border-border border-(length:--stroke-hairline)",
        "rounded-(--radius-container)",
        cornerClass(c),
      );
    case "header":
      return "gap-(--space-row-gap)";
    case "title":
      return "text-(length:--text-label) leading-(--text-label--line-height) text-popover-foreground";
    case "description":
      return "text-pretty text-(length:--text-detail) leading-(--text-detail--line-height) text-muted-foreground";
    case "body":
      return "gap-(--space-control-gap)";
  }
}
