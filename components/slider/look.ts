// Slider's look: horizontal or vertical interactive track band, inner groove indicator, filled range,
// thumb obeying `controls.slider`, and optional tabular value readout.

import type { ResolvedControls } from "../../theme";
import { cx, focusClasses, STATE_DISABLED } from "../core";

export type SliderPart = "container" | "slider" | "track" | "indicator" | "range" | "thumb" | "value";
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
    case "slider":
      return cx(vertical ? "items-center" : "flex-1", focusClasses(c, "self"));
    case "track":
      return vertical ? "items-center" : "w-full justify-center";
    case "indicator":
      return cx(vertical ? "h-full" : "w-full", style === "tonal" ? "bg-secondary" : "bg-muted");
    case "range":
      return "bg-primary";
    case "thumb":
      if (style === "ringed") {
        return cx("bg-primary border-card rounded-full", focusClasses(c, "self"));
      }
      if (style === "pill") {
        return cx(
          "bg-primary-foreground border-border rounded-full border-(length:--stroke-hairline)",
          focusClasses(c, "self"),
        );
      }
      if (style === "tonal") {
        return cx("bg-primary rounded-full shadow-sm", focusClasses(c, "self"));
      }
      return cx(
        "bg-card border-input rounded-full border-(length:--stroke-control) shadow-sm",
        focusClasses(c, "self"),
      );
    case "value":
      return cx(
        vertical ? "text-center" : "min-w-(--control-lg) text-right",
        "text-muted-foreground font-mono text-(length:--text-detail) leading-(--text-detail--line-height) tabular-nums",
      );
  }
}
