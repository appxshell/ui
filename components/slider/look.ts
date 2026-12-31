// Slider's look: horizontal or vertical interactive track band, a groove behind it, filled range,
// or the parts of a split track, thumb obeying `controls.slider`, and optional tabular value readout.

import type { ResolvedControls } from "../../theme";
import { cx, partFocusClasses, STATE_DISABLED, TYPE } from "../core";

export type SliderPart =
  | "container"
  | "rail"
  | "groove"
  | "segments"
  | "rest"
  | "chosen"
  | "slider"
  | "track"
  | "indicator"
  | "range"
  | "thumb"
  | "value";
export type SliderOrientation = "horizontal" | "vertical";
export type SliderLookOptions = { orientation: SliderOrientation };

export function sliderLook(part: SliderPart, o: SliderLookOptions, c: ResolvedControls): string {
  const vertical = o.orientation === "vertical";
  const style = c.slider.style;
  switch (part) {
    case "container":
      return cx(
        vertical
          ? "flex-col-reverse items-center gap-(--space-control-gap)"
          : "w-full flex-row items-center gap-(--space-control-gap)",
        STATE_DISABLED,
      );
    case "rail":
      return vertical ? "items-center" : "flex-1 justify-center";
    case "groove":
      return cx("bg-groove pointer-events-none absolute", vertical ? "inset-y-0" : "inset-x-0");
    // The parts of a split track, which leave the gap around the thumb to what lies behind.
    case "segments":
      return "pointer-events-none absolute";
    case "rest":
      return cx("bg-selection absolute", vertical ? "inset-x-0" : "inset-y-0");
    case "chosen":
      return cx("bg-primary absolute", vertical ? "inset-x-0" : "inset-y-0");
    case "slider":
      return vertical ? "items-center" : "w-full";
    case "track":
      return vertical ? "items-center" : "w-full justify-center";
    case "indicator":
      return vertical ? "h-full" : "w-full";
    case "range":
      return style === "split" ? "" : "bg-primary";
    case "thumb":
      if (style === "ringed") {
        return cx("bg-primary border-card rounded-full", partFocusClasses(c));
      }
      if (style === "pill") {
        return cx(
          "bg-primary-foreground border-border rounded-full border-(length:--stroke-hairline)",
          partFocusClasses(c),
        );
      }
      if (style === "split") {
        return cx("bg-primary rounded-full", partFocusClasses(c));
      }
      return cx("bg-card border-input rounded-full border-(length:--stroke-control) shadow-sm", partFocusClasses(c));
    case "value":
      return cx(
        vertical ? "text-center" : "min-w-(--control-lg) text-end",
        "text-muted-foreground tabular-nums",
        TYPE.detail,
      );
  }
}
