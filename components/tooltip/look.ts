// Tooltip's look: floating hint bubble obeying theme's explicit `controls.tooltipSurface` (`popover` vs `inverse`).

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, TYPE } from "../core";

export type TooltipPart = "bubble" | "label";
export function tooltipLook(part: TooltipPart, _o: Record<string, never>, c: ResolvedControls): string {
  switch (part) {
    case "bubble":
      return cx(
        "flex-row items-center gap-(--space-control-gap) px-(--space-control-gap) py-(--space-part-gap)",
        "rounded-(--radius)",
        cornerClass(c),
      );
    case "label":
      return cx(TYPE.detail, c.tooltipSurface === "inverse" ? "text-background" : "text-popover-foreground");
  }
}
