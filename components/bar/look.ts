// Bar's look: the chrome layer's fill, with a divider on the content side when docked or a full edge when floating.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx } from "../core";

export type BarPart = "container" | "progressive" | "progressiveContent";
export type BarPlacement = "top" | "bottom" | "left" | "right" | "floating";
export type BarLookOptions = {
  placement: BarPlacement;
  bordered: boolean;
  translucent: boolean;
};

const EDGE: Record<BarPlacement, string> = {
  top: "border-b-(length:--stroke-hairline) border-layer-chrome-border",
  bottom: "border-t-(length:--stroke-hairline) border-layer-chrome-border",
  left: "border-r-(length:--stroke-hairline) border-layer-chrome-border",
  right: "border-l-(length:--stroke-hairline) border-layer-chrome-border",
  floating: "border-(length:--stroke-hairline) border-layer-chrome-border",
};

export function barLook(part: BarPart, o: BarLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "progressive":
      return "relative overflow-hidden";
    case "progressiveContent":
      return "relative";
    case "container":
      return cx(
        // A material draws its own rim, so the edge line belongs to the solid fill only.
        o.translucent ? "relative overflow-hidden" : "bg-layer-chrome-bg",
        o.bordered && !o.translucent && EDGE[o.placement],
        o.placement === "floating" && cx("rounded-(--radius-container)", cornerClass(c)),
      );
  }
}
