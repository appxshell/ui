// Panel's look: the float layer's fill and edge, for when no material is drawn.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx } from "../core";

export type PanelPart = "container";
export type PanelRadius = "none" | "control" | "container" | "modal";
export type PanelLookOptions = {
  radius: PanelRadius;
  translucent: boolean;
};

const RADIUS: Record<PanelRadius, string> = {
  none: "",
  control: "rounded-(--radius-control)",
  container: "rounded-(--card-radius)",
  modal: "rounded-(--dialog-radius)",
};

export function panelLook(_part: PanelPart, o: PanelLookOptions, c: ResolvedControls): string {
  return cx(
    // A material draws its own rim, so the edge line belongs to the solid fill only.
    o.translucent
      ? "relative overflow-hidden"
      : "bg-layer-float-bg border-layer-float-border border-(length:--stroke-hairline)",
    RADIUS[o.radius],
    o.radius !== "none" && cornerClass(c),
  );
}
