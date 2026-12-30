// Toggle & ToggleGroup's look: `soft` (filled) and `ghost` (bare toolbar button).

import type { ResolvedControls } from "../../theme";
import {
  activeLabelClass,
  buttonContentClasses,
  cornerClass,
  cx,
  focusClasses,
  POINTER_FILL,
  STATE_DISABLED,
  TRACK_SURFACE,
} from "../core";

export type TogglePart = "group" | "container" | "label" | "icon";
export type ToggleVariant = "soft" | "ghost";
export type ToggleLookOptions = {
  variant: ToggleVariant;
  iconOnly?: boolean;
  hasIcon?: boolean;
  /** For a group: it draws a track. */
  tracked?: boolean;
  /** For a group without a track: its toggles run in a column. */
  vertical?: boolean;
  /** True inside a group that draws a track: the track sets the height and the toggle fills it. */
  inTrack?: boolean;
  /** It is glass, or lies in a track of glass. */
  glass?: boolean;
  /** It is glass that grows under a press. */
  swells?: boolean;
};

function height(o: ToggleLookOptions): string {
  if (o.inTrack) return "self-stretch";
  return o.iconOnly ? "h-(--control-md)" : "min-h-(--control-md)";
}

function surface(o: ToggleLookOptions): string {
  return cx(
    o.variant === "ghost" ? "bg-transparent" : "bg-secondary",
    POINTER_FILL,
    // On glass it has the plate of a chosen segment.
    o.glass
      ? "aria-pressed:bg-glass-plate aria-pressed:hover:bg-glass-plate aria-pressed:active:bg-glass-plate"
      : "aria-pressed:bg-selection aria-pressed:hover:bg-selection aria-pressed:active:bg-selection",
  );
}

// On a picture words in the main color are hard to tell from what lies behind.
const textColor = (o: ToggleLookOptions) =>
  o.glass ? "text-foreground" : "text-secondary-foreground group-aria-pressed:text-primary-ink";

export function toggleLook(part: TogglePart, o: ToggleLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "group":
      if (!o.tracked) {
        return cx(
          o.vertical ? "flex-col items-stretch" : "flex-row items-center self-start",
          "gap-(--space-part-gap)",
          STATE_DISABLED,
        );
      }
      return cx(
        "min-h-(--control-md) flex-row items-center gap-(--space-row-gap) self-start",
        TRACK_SURFACE,
        cornerClass(c),
        STATE_DISABLED,
      );
    case "container":
      return cx(
        "group",
        buttonContentClasses({ ...o, ghost: o.variant === "ghost" }),
        !o.iconOnly && !o.inTrack && "py-px",
        height(o),
        cornerClass(c),
        surface(o),
        focusClasses(c),
        !o.swells && "motion-safe:active:scale-(--press-scale)",
        STATE_DISABLED,
      );
    case "label":
      return cx(
        textColor(o),
        "text-(length:--text-label) select-none",
        // A compact track is lower than the label's own line
        o.inTrack ? "leading-tight" : "leading-(--text-label--line-height)",
        activeLabelClass(c),
      );
    case "icon":
      return cx(textColor(o), "size-(--icon-md) items-center justify-center", activeLabelClass(c));
  }
}
