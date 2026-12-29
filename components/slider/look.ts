// Slider's look: horizontal or vertical interactive track band, a groove behind it, filled range,
// thumb obeying `controls.slider`, and optional tabular value readout.

import type { ResolvedControls } from "../../theme";
import { cx, focusClasses, STATE_DISABLED } from "../core";

export type SliderPart =
  "container" | "rail" | "groove" | "slider" | "track" | "indicator" | "range" | "thumb" | "value";
export type SliderOrientation = "horizontal" | "vertical";
export type SliderLookOptions = { orientation: SliderOrientation };

export function sliderLook(part: SliderPart, o: SliderLookOptions, c: ResolvedControls): string {
  const vertical = o.orientation === "vertical";
  const style = c.slider?.style ?? "default";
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
    case "slider":
      return cx(vertical ? "items-center" : "w-full", focusClasses(c));
    case "track":
      return vertical ? "items-center" : "w-full justify-center";
    case "indicator":
      return vertical ? "h-full" : "w-full";
    case "range":
      return "bg-primary";
    case "thumb":
      if (style === "ringed") {
        return cx("bg-primary border-card rounded-full", focusClasses(c));
      }
      if (style === "pill") {
        return cx(
          "bg-primary-foreground border-border rounded-full border-(length:--stroke-hairline)",
          focusClasses(c),
        );
      }
      if (style === "tonal") {
        return cx("bg-primary rounded-full shadow-sm", focusClasses(c));
      }
      return cx("bg-card border-input rounded-full border-(length:--stroke-control) shadow-sm", focusClasses(c));
    case "value":
      return cx(
        vertical ? "text-center" : "min-w-(--control-lg) text-end",
        "text-muted-foreground text-(length:--text-detail) leading-(--text-detail--line-height) tabular-nums",
      );
  }
}
