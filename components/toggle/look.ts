// Toggle & ToggleGroup's look: `outline` (a line around it, or a hollow) and `ghost` (bare toolbar button).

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

export type TogglePart = "group" | "container" | "plate" | "label" | "icon";
export type ToggleVariant = "outline" | "ghost";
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
  /** It rises while it is on, in a theme whose buttons are raised. */
  raised?: boolean;
  /** It is a hollow in the page, with a plate in it while on, in a theme whose tracks are sunk. */
  sunk?: boolean;
  /** It is glass, or lies in a track of glass. */
  glass?: boolean;
  /** It is glass that grows under a press. */
  swells?: boolean;
};

function height(o: ToggleLookOptions): string {
  if (o.inTrack) return "self-stretch";
  return o.iconOnly ? "h-(--control-md)" : "min-h-(--control-md)";
}

/** The fill of a toggle that is on, which the pointer does not change. */
function chosenFill(o: ToggleLookOptions): string {
  // On glass, and in a track, it has the plate of a chosen segment.
  if (o.glass)
    return "aria-pressed:bg-glass-plate aria-pressed:hover:bg-glass-plate aria-pressed:active:bg-glass-plate";
  if (o.sunk) return "aria-pressed:bg-muted aria-pressed:hover:bg-muted aria-pressed:active:bg-muted";
  if (o.inTrack || o.raised) return "aria-pressed:bg-card aria-pressed:hover:bg-card aria-pressed:active:bg-card";
  // A theme with flat buttons.
  return "aria-pressed:bg-selection aria-pressed:hover:bg-selection aria-pressed:active:bg-selection";
}

function surface(o: ToggleLookOptions): string {
  return cx(
    o.sunk ? "bg-muted" : "bg-transparent",
    // The line of a segment's plate, there from the start so that nothing moves.
    o.inTrack && "aria-pressed:border-border border-(length:--stroke-hairline) border-transparent",
    POINTER_FILL,
    chosenFill(o),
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
    // Not in the way of a press, and under the icon and the label.
    case "plate":
      return "pointer-events-none absolute";
    case "label":
      return cx(
        textColor(o),
        "text-(length:--text-label) select-none",
        // A compact track is lower than the label's own line, and the plate's line takes room too.
        o.inTrack ? "-my-px leading-tight" : "leading-(--text-label--line-height)",
        activeLabelClass(c),
      );
    case "icon":
      return cx(textColor(o), "size-(--icon-md) items-center justify-center", activeLabelClass(c));
  }
}
