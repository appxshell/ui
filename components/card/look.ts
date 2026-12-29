// Card's look: the content layer's fill, with edge and concentric radius.

import type { ResolvedControls } from "../../theme";
import { cx, STATE_DRAGGING, surfaceCornerClass, type SurfaceRadius } from "../core";

export type CardPart = "container";
export type CardLookOptions = {
  radius: SurfaceRadius;
  bordered: boolean;
};

const EDGE = "border-(length:--stroke-control) border-layer-content-border";

export function cardLook(_part: CardPart, o: CardLookOptions, c: ResolvedControls): string {
  return cx(
    "bg-layer-content-bg",
    o.bordered && EDGE,
    surfaceCornerClass(c, o.radius),
    // An outline, because a card may have no line to color.
    "data-drag-over:outline-primary-ink data-drag-over:outline-2",
    STATE_DRAGGING,
  );
}
