// Surface's look: layer background (or recessed inset well), border/rim and concentric radius from tokens.

import type { Layer, ResolvedControls } from "../../theme";
import { cornerClass, cx } from "../core";

export type SurfacePart = "container";
export type SurfaceVariant = "default" | "inset";
export type SurfaceRadius = "none" | "control" | "container" | "modal";
export type SurfaceLookOptions = {
  layer: Layer;
  variant: SurfaceVariant;
  radius: SurfaceRadius;
  bordered: boolean;
  translucent: boolean;
};

const BG: Record<Layer, string> = {
  base: "bg-layer-base-bg",
  content: "bg-layer-content-bg",
  chrome: "bg-layer-chrome-bg",
  modal: "bg-layer-modal-bg",
  float: "bg-layer-float-bg",
};

const BORDER: Record<Layer, string> = {
  base: "",
  content: "border-(length:--stroke-control) border-layer-content-border",
  chrome: "border-(length:--stroke-hairline) border-layer-chrome-border",
  modal: "border-(length:--stroke-control) border-layer-modal-border",
  float: "border-(length:--stroke-control) border-layer-float-border",
};

const RADIUS: Record<SurfaceRadius, string> = {
  none: "",
  control: "rounded-(--radius-control)",
  container: "rounded-(--card-radius)",
  modal: "rounded-(--dialog-radius)",
};

export function surfaceLook(part: SurfacePart, o: SurfaceLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "container":
      if (o.variant === "inset") {
        return cx(
          "bg-muted",
          o.bordered && "border-border border-(length:--stroke-hairline)",
          RADIUS[o.radius],
          o.radius !== "none" && cornerClass(c),
        );
      }
      return cx(
        o.layer === "base" && "flex-1",
        o.translucent ? "overflow-hidden" : BG[o.layer],
        o.bordered && (o.translucent ? "border-glass-rim border-(length:--stroke-hairline)" : BORDER[o.layer]),
        RADIUS[o.radius],
        o.radius !== "none" && cornerClass(c),
      );
  }
}
