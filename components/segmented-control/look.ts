// SegmentedControl's look: sunken track with a spring-gliding selection plate.
// Exact concentric corner radii, inset and sizing come from core/metrics.ts (`segmentedMetrics`).

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, focusClasses, STATE_DISABLED } from "../core";

export type SegmentedControlPart = "container" | "frame" | "plate" | "segment" | "label";
export type SegmentedControlLookOptions = {
  fill: boolean;
  hasPlate: boolean;
};

export function segmentedControlLook(
  part: SegmentedControlPart,
  o: SegmentedControlLookOptions,
  c: ResolvedControls,
): string {
  const tonalFill = c.segmentedCapsule === "always";
  const bevelPlate = Boolean(c.faces?.segmentedPlate);
  const curve = cornerClass(c);
  switch (part) {
    case "container":
      return cx(
        "relative flex-row items-center gap-0.5",
        o.fill ? "self-stretch" : "self-start",
        tonalFill
          ? "bg-background border-border border-(length:--stroke-control)"
          : "bg-muted border-border border-(length:--stroke-hairline)",
        curve,
        STATE_DISABLED,
      );
    case "frame":
      return "pointer-events-none absolute";
    case "plate":
      if (tonalFill) {
        return cx("bg-selection absolute top-0 bottom-0", curve);
      }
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
        !o.hasPlate && (tonalFill ? "aria-pressed:bg-selection" : "aria-pressed:bg-card"),
        focusClasses(c, "self"),
        STATE_DISABLED,
      );
    case "label":
      return cx(
        "text-muted-foreground leading-none select-none",
        tonalFill ? "group-aria-pressed:text-primary-ink" : "group-aria-pressed:text-foreground",
      );
  }
}
