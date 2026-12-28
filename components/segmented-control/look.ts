// SegmentedControl's look: sunken track with a spring-gliding selection plate.
// Concentric corners and the inset come from core/metrics.ts (`trackMetrics`), sizing from `segmentedMetrics`.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, focusClasses, STATE_DISABLED } from "../core";

export type SegmentedControlPart = "container" | "frame" | "plate" | "segment" | "label";
export type SegmentedControlLookOptions = {
  fill: boolean;
  hasPlate: boolean;
  /** True when a material draws the track. */
  glass: boolean;
  /** True when a material lies behind the labels: the track's own, or a bar or overlay around it. */
  overMaterial: boolean;
};

export function segmentedControlLook(
  part: SegmentedControlPart,
  o: SegmentedControlLookOptions,
  c: ResolvedControls,
): string {
  const bevelPlate = Boolean(c.faces?.segmentedPlate ?? c.finishes?.knob);
  const curve = cornerClass(c);
  switch (part) {
    case "container":
      return cx(
        "relative flex-row items-center gap-0.5",
        o.fill ? "self-stretch" : "self-start",
        o.glass ? "overflow-hidden bg-transparent" : "bg-muted border-border border-(length:--stroke-hairline)",
        curve,
        STATE_DISABLED,
      );
    case "frame":
      return "pointer-events-none absolute";
    case "plate":
      if (bevelPlate) {
        return cx("bg-card border-border absolute top-0 bottom-0 border-(length:--stroke-hairline)", curve);
      }
      return cx("bg-card border-border absolute top-0 bottom-0 border-(length:--stroke-hairline) shadow-sm", curve);
    case "segment":
      return cx(
        "group relative flex-row items-center justify-center gap-1.5",
        curve,
        o.fill ? "flex-1" : "shrink-0",
        "hover:bg-accent/50 active:bg-accent/70",
        !o.hasPlate && "aria-pressed:bg-card",
        focusClasses(c, "self"),
        STATE_DISABLED,
      );
    case "label":
      return cx(
        o.overMaterial ? "text-foreground" : "text-muted-foreground",
        "group-aria-pressed:text-foreground leading-tight select-none",
      );
  }
}
