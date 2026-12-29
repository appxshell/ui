// Toggle & ToggleGroup's look: `soft` (filled) and `ghost` (bare toolbar button).

import type { ResolvedControls } from "../../theme";
import { activeLabelClass, cornerClass, cx, focusClasses, POINTER_FILL, STATE_DISABLED } from "../core";

export type TogglePart = "group" | "groupFace" | "container" | "face" | "label" | "icon";
export type ToggleVariant = "soft" | "ghost";
export type ToggleLookOptions = {
  variant: ToggleVariant;
  iconOnly?: boolean;
  hasIcon?: boolean;
  /** True inside a group that draws a track: the track sets the height and the toggle fills it. */
  inTrack?: boolean;
  /** True when a material draws the surface, of the toggle or of the group's track. */
  glass?: boolean;
  /** True when the WGSL shader draws it: its view holds the content, so the padding moves to `face`. */
  shader?: boolean;
};

function horizontalPadding(o: ToggleLookOptions): string {
  if (o.iconOnly) return "";
  if (o.variant === "ghost") return "px-(--space-control-x)";
  if (o.hasIcon) return "pl-(--space-button-icon-x) pr-(--space-button-x)";
  return "px-(--space-button-x)";
}

function height(o: ToggleLookOptions): string {
  if (o.inTrack) return "self-stretch";
  return o.iconOnly ? "h-(--control-md)" : "min-h-(--control-md)";
}

function contentLayout(o: ToggleLookOptions): string {
  return cx(
    "flex-row items-center justify-center gap-(--space-control-gap)",
    horizontalPadding(o),
    !o.iconOnly && !o.inTrack && "py-px",
  );
}

function surface(o: ToggleLookOptions): string {
  if (o.glass) return "overflow-hidden bg-transparent";
  return cx(
    o.variant === "ghost" ? "bg-transparent" : "bg-secondary",
    POINTER_FILL,
    "aria-pressed:bg-selection aria-pressed:hover:bg-selection aria-pressed:active:bg-selection",
  );
}

function restColor(o: ToggleLookOptions): string {
  return o.glass ? "text-foreground" : "text-secondary-foreground";
}

export function toggleLook(part: TogglePart, o: ToggleLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "group":
      if (o.variant !== "ghost") return cx("flex-row items-center gap-(--space-part-gap) self-start", STATE_DISABLED);
      return cx(
        "min-h-(--control-md) flex-row items-center gap-(--space-row-gap) self-start",
        // A soft toggle carries its own fill, so only the bare ones share a track.
        o.glass ? "overflow-hidden bg-transparent" : "bg-muted border-border border-(length:--stroke-hairline)",
        cornerClass(c),
        STATE_DISABLED,
      );
    case "groupFace":
      return "grow flex-row items-center gap-(--space-row-gap) self-stretch";
    case "container":
      return cx(
        "group",
        o.shader ? "flex-row" : contentLayout(o),
        height(o),
        cornerClass(c),
        surface(o),
        focusClasses(c),
        !o.glass && "motion-safe:active:scale-(--press-scale)",
        STATE_DISABLED,
      );
    case "face":
      return cx("grow self-stretch", contentLayout(o));
    case "label":
      return cx(
        restColor(o),
        "text-(length:--text-label) select-none",
        // A compact track is lower than the label's own line
        o.inTrack ? "leading-tight" : "leading-(--text-label--line-height)",
        "group-aria-pressed:text-primary-ink",
        activeLabelClass(c),
      );
    case "icon":
      return cx(
        restColor(o),
        "size-(--icon-md) items-center justify-center",
        "group-aria-pressed:text-primary-ink",
        activeLabelClass(c),
      );
  }
}
