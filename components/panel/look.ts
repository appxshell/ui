// Panel's look: a divider under a bar, and an edge line all around a free panel.

import type { ResolvedControls } from "../../theme";
import { cx, surfaceCornerClass, type SurfaceRadius } from "../core";

export type PanelPart = "container" | "face";
export type PanelEdge = "top" | "bottom" | "left" | "right";
export type PanelLookOptions = {
  edge: PanelEdge | undefined;
  radius: SurfaceRadius;
  contrastHigh: boolean;
};

/** The divider lies on the content side, so opposite the edge. */
const DIVIDER: Record<PanelEdge, string> = {
  top: "border-b-(length:--stroke-hairline) border-layer-chrome-border",
  bottom: "border-t-(length:--stroke-hairline) border-layer-chrome-border",
  left: "border-r-(length:--stroke-hairline) border-layer-chrome-border",
  right: "border-l-(length:--stroke-hairline) border-layer-chrome-border",
};

/** A sidebar stands out by its color; high contrast draws it in the page's, so only there it needs the line. */
const isBar = (edge: PanelEdge) => edge === "top" || edge === "bottom";

export function panelLook(part: PanelPart, o: PanelLookOptions, c: ResolvedControls): string {
  const corners = surfaceCornerClass(c, o.radius);
  if (part === "face") {
    return cx(!o.edge && "border-layer-float-border border-(length:--stroke-hairline)", corners);
  }
  return cx("relative", o.edge && (isBar(o.edge) || o.contrastHigh) && DIVIDER[o.edge], corners);
}
