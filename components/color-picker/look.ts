// ColorPicker's look: the area, the sliders, the field and the swatches, one under the other.

import type { ResolvedControls } from "../../theme";
import {
  cornerClass,
  cx,
  FIELD_LAYOUT,
  fieldEdgeClasses,
  fieldHovers,
  focusClasses,
  POINTER_FILL,
  STATE_DISABLED,
  TYPE,
} from "../core";

export type ColorPickerPart =
  "container" | "area" | "panel" | "slider" | "track" | "thumb" | "row" | "preview" | "field" | "dropper" | "swatch";

export function colorPickerLook(part: ColorPickerPart, _o: Record<string, never>, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx("w-full gap-(--space-control-gap)", STATE_DISABLED);
    case "area":
      return "w-full";
    case "panel":
      return cx("rounded-(--radius)", cornerClass(c));
    case "slider":
      return "w-full justify-center";
    case "track":
      return "rounded-full";
    // A light and a dark line, so one of them shows on any color.
    case "thumb":
      return "border-background ring-foreground/40 dark:border-foreground dark:ring-background/40 rounded-full border-(length:--focus-ring-width) ring-(length:--stroke-hairline) focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-ring";
    case "row":
      return "flex-row flex-wrap items-center gap-(--space-control-gap)";
    case "preview":
      return cx("border-line rounded-(--radius) border-(length:--stroke-hairline)", cornerClass(c));
    case "field":
      return cx(
        "text-foreground min-h-(--control-md) flex-1",
        FIELD_LAYOUT,
        fieldEdgeClasses(c, { hover: fieldHovers(c) }),
        TYPE.body,
      );
    case "dropper":
      return cx(
        "size-(--control-md) items-center justify-center rounded-(--button-radius) disabled:hidden",
        cornerClass(c),
        POINTER_FILL,
        focusClasses(c),
      );
    case "swatch":
      return "border-line rounded-full border-(length:--stroke-hairline)";
  }
}
