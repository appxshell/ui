// ColorPicker's look: the area, the sliders, the field and the swatches, one under the other.

import type { ResolvedControls } from "../../theme";
import {
  cornerClass,
  cx,
  fieldEdgeClasses,
  fieldHovers,
  focusClasses,
  iconButtonClass,
  POINTER_FILL,
  STATE_DISABLED,
  TYPE,
} from "../core";

export type ColorPickerPart =
  | "container"
  | "area"
  | "panel"
  | "sliders"
  | "slider"
  | "track"
  | "thumb"
  | "row"
  | "preview"
  | "dropper"
  | "field"
  | "format"
  | "formatName"
  | "divider"
  | "text"
  | "number"
  | "unit"
  | "swatch";

export function colorPickerLook(part: ColorPickerPart, _o: Record<string, never>, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx("w-full gap-(--space-control-gap)", STATE_DISABLED);
    case "area":
      return "w-full";
    case "panel":
      return cx("rounded-(--radius)", cornerClass(c));
    case "sliders":
      return "flex-1 gap-(--space-part-gap)";
    case "slider":
      return "w-full justify-center";
    case "track":
      return "rounded-full";
    // A light and a dark line, so one of them shows on any color.
    case "thumb":
      return "border-background ring-foreground/40 dark:border-foreground dark:ring-background/40 rounded-full border-(length:--focus-ring-width) ring-(length:--stroke-hairline) focus-visible:outline-(length:--focus-ring-width) focus-visible:outline-ring";
    case "row":
      return "flex-row flex-wrap items-center gap-(--space-control-gap)";
    case "preview":
      return cx("border-line rounded-(--radius) border-(length:--stroke-hairline)", cornerClass(c));
    case "field":
      return cx(
        // The same pixel free above, below and before the format, whose fill then runs parallel to the edge.
        "min-h-(--control-md) w-full flex-row items-center py-px ps-px",
        fieldEdgeClasses(c, { hover: fieldHovers(c) }),
      );
    case "format":
      return cx(
        "flex-row items-center gap-(--space-part-gap) self-stretch pe-(--space-control-gap)",
        POINTER_FILL,
        focusClasses(c),
      );
    case "formatName":
      return cx("text-foreground select-none", TYPE.body);
    case "divider":
      return "bg-line w-(--stroke-hairline) self-stretch";
    case "text":
      return cx("text-foreground flex-1 self-stretch px-(--space-field-x)", TYPE.body);
    // Even shares of the field, whatever number they hold.
    case "number":
      return cx("text-foreground flex-1 self-stretch text-center tabular-nums", TYPE.body);
    case "unit":
      return cx("text-muted-foreground pe-(--space-control-gap) select-none", TYPE.detail);
    case "dropper":
      // Where the screen cannot be read, it is disabled.
      return cx(iconButtonClass(c), "disabled:hidden");
    case "swatch":
      return "border-line rounded-full border-(length:--stroke-hairline)";
  }
}
