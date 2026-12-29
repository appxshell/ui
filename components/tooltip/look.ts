// Tooltip's look: floating hint bubble obeying theme's explicit `controls.tooltipSurface` (`popover` vs `inverse`).

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, FLOAT_SURFACE, TYPE } from "../core";

export type TooltipPart = "bubble" | "label" | "shortcut";
export function tooltipLook(part: TooltipPart, _o: Record<string, never>, c: ResolvedControls): string {
  const inverse = c.tooltipSurface === "inverse";
  switch (part) {
    case "bubble":
      return cx(
        "flex-row items-center gap-(--space-control-gap) px-(--space-control-gap) py-(--space-part-gap)",
        inverse ? "bg-foreground border-(length:--stroke-hairline) border-transparent" : FLOAT_SURFACE,
        "rounded-(--radius)",
        cornerClass(c),
      );
    case "label":
      return cx(TYPE.detail, inverse ? "text-background" : "text-popover-foreground");
    case "shortcut":
      return cx("font-mono", TYPE.caption, inverse ? "text-background/70" : "text-muted-foreground");
  }
}
