// Card's look: the content layer's fill and edge, or a faint tint of what it stands on.

import type { ResolvedControls } from "../../theme";
import { cx, STATE_DRAGGING, surfaceCornerClass, type SurfaceRadius } from "../core";

export type CardVariant = "soft";
export type CardPart = "container";
export type CardLookOptions = {
  radius: SurfaceRadius;
  bordered: boolean;
  soft: boolean;
  contrastHigh: boolean;
};

const EDGE = "border-(length:--stroke-control) border-layer-content-border";

export function cardLook(_part: CardPart, o: CardLookOptions, c: ResolvedControls): string {
  return cx(
    // A tint, so that it shows on any surface and the tracks and fields on it still do.
    o.soft ? "bg-foreground/5" : "bg-layer-content-bg",
    o.bordered && (!o.soft || o.contrastHigh) && EDGE,
    surfaceCornerClass(c, o.radius),
    // An outline, because a card may have no line to color.
    "data-drag-over:outline-primary-ink data-drag-over:outline-2",
    STATE_DRAGGING,
  );
}
