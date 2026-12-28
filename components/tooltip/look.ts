// Tooltip's look: floating hint bubble obeying theme's explicit `controls.tooltipSurface` (`popover` vs `inverse`).

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx } from "../core";

export type TooltipPart = "bubble" | "label" | "shortcut";
export type TooltipLookOptions = {
  translucent: boolean;
};

export function tooltipLook(part: TooltipPart, o: TooltipLookOptions, c: ResolvedControls): string {
  const inverse = c.tooltipSurface === "inverse";
  switch (part) {
    case "bubble":
      return cx(
        "flex-row items-center gap-(--space-control-gap) px-(--space-control-gap) py-(--space-part-gap)",
        inverse
          ? "bg-foreground border-(length:--stroke-hairline) border-transparent"
          : o.translucent
            ? "border-glass-rim overflow-hidden border-(length:--stroke-hairline)"
            : "bg-popover border-border border-(length:--stroke-hairline)",
        "rounded-(--radius)",
        cornerClass(c),
      );
    case "label":
      return cx(
        "text-(length:--text-detail) leading-(--text-detail--line-height)",
        inverse ? "text-background" : "text-popover-foreground",
      );
    case "shortcut":
      return cx(
        "font-mono text-(length:--text-caption) leading-(--text-caption--line-height)",
        inverse ? "text-background/70" : "text-muted-foreground",
      );
  }
}
