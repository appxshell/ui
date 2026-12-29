// SegmentedControl's look: a track with a spring-gliding selection plate.
// Concentric corners and the inset come from core/metrics.ts (`trackMetrics`), sizing from `segmentedMetrics`.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, focusClasses, POINTER_FILL, STATE_DISABLED, TRACK_SURFACE } from "../core";

export type SegmentedControlPart = "container" | "frame" | "plate" | "segment" | "label";
export type SegmentedControlLookOptions = {
  fill: boolean;
  hasPlate: boolean;
  /** The track is glass, over which muted words are hard to read. */
  glass: boolean;
};

export function segmentedControlLook(
  part: SegmentedControlPart,
  o: SegmentedControlLookOptions,
  c: ResolvedControls,
): string {
  const bevelPlate = Boolean(c.faces.segmentedPlate);
  const curve = cornerClass(c);
  switch (part) {
    case "container":
      return cx(
        "relative flex-row items-center gap-(--space-row-gap)",
        o.fill ? "self-stretch" : "self-start",
        TRACK_SURFACE,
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
        "group relative flex-row items-center justify-center gap-(--space-control-gap)",
        curve,
        o.fill ? "flex-1" : "shrink-0",
        POINTER_FILL,
        o.hasPlate || o.glass
          ? "aria-pressed:hover:bg-transparent aria-pressed:active:bg-transparent"
          : "aria-pressed:bg-card aria-pressed:hover:bg-card aria-pressed:active:bg-card",
        focusClasses(c),
        STATE_DISABLED,
      );
    case "label":
      return cx(
        o.glass ? "text-foreground" : "text-muted-foreground",
        "group-aria-pressed:text-foreground text-(length:--text-label) leading-tight select-none",
      );
  }
}
