// Card's look: the content layer's fill, with edge and concentric radius.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, STATE_DRAGGING } from "../core";

export type CardPart = "container";
export type CardRadius = "none" | "control" | "container" | "modal";
export type CardLookOptions = {
  radius: CardRadius;
  bordered: boolean;
};

const EDGE = "border-(length:--stroke-control) border-layer-content-border";

const RADIUS: Record<CardRadius, string> = {
  none: "",
  control: "rounded-(--radius)",
  container: "rounded-(--radius-container)",
  modal: "rounded-(--radius-modal)",
};

export function cardLook(_part: CardPart, o: CardLookOptions, c: ResolvedControls): string {
  return cx(
    "bg-layer-content-bg",
    o.bordered && EDGE,
    RADIUS[o.radius],
    o.radius !== "none" && cornerClass(c),
    "data-drag-over:border-primary-ink",
    STATE_DRAGGING,
  );
}
