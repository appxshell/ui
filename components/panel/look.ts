// Panel's look: a divider under a bar, and the layer's fill and edge line when no material is drawn.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx } from "../core";

export type PanelPart = "container";
export type PanelEdge = "top" | "bottom" | "left" | "right";
export type PanelRadius = "none" | "control" | "container" | "modal";
export type PanelLookOptions = {
  edge: PanelEdge | undefined;
  radius: PanelRadius;
  translucent: boolean;
  contrastHigh: boolean;
};

/** The divider lies on the content side, so opposite the edge. */
const DIVIDER: Record<PanelEdge, string> = {
  top: "border-b-(length:--stroke-hairline) border-layer-chrome-border",
  bottom: "border-t-(length:--stroke-hairline) border-layer-chrome-border",
  left: "border-r-(length:--stroke-hairline) border-layer-chrome-border",
  right: "border-l-(length:--stroke-hairline) border-layer-chrome-border",
};

const RADIUS: Record<PanelRadius, string> = {
  none: "",
  control: "rounded-(--radius)",
  container: "rounded-(--radius-container)",
  modal: "rounded-(--radius-modal)",
};

/** A sidebar stands out by its color; high contrast draws it in the page's, so only there it needs the line. */
const isBar = (edge: PanelEdge) => edge === "top" || edge === "bottom";

export function panelLook(_part: PanelPart, o: PanelLookOptions, c: ResolvedControls): string {
  return cx(
    o.translucent ? "relative overflow-hidden" : o.edge ? "bg-layer-chrome-bg" : "bg-layer-float-bg",
    o.edge && (isBar(o.edge) || o.contrastHigh) && DIVIDER[o.edge],
    // Free, a material draws its own rim, so the edge line belongs to the solid fill only.
    !o.edge && !o.translucent && "border-layer-float-border border-(length:--stroke-hairline)",
    RADIUS[o.radius],
    o.radius !== "none" && cornerClass(c),
  );
}
