// Card's look: the content layer's opaque fill, or a recessed muted well, with edge and concentric radius.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, STATE_DRAGGING } from "../core";

export type CardPart = "container";
export type CardVariant = "default" | "inset";
export type CardRadius = "none" | "control" | "container" | "modal";
export type CardLookOptions = {
  variant: CardVariant;
  radius: CardRadius;
  bordered: boolean;
};

const FILL: Record<CardVariant, string> = {
  default: "bg-layer-content-bg",
  inset: "bg-muted",
};

const EDGE: Record<CardVariant, string> = {
  default: "border-(length:--stroke-control) border-layer-content-border",
  inset: "border-border border-(length:--stroke-hairline)",
};

const RADIUS: Record<CardRadius, string> = {
  none: "",
  control: "rounded-(--radius)",
  container: "rounded-(--radius-container)",
  modal: "rounded-(--radius-modal)",
};

export function cardLook(_part: CardPart, o: CardLookOptions, c: ResolvedControls): string {
  return cx(
    FILL[o.variant],
    o.bordered && EDGE[o.variant],
    RADIUS[o.radius],
    o.radius !== "none" && cornerClass(c),
    "data-drag-over:border-primary-ink",
    STATE_DRAGGING,
  );
}
