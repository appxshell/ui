// DateTimeField's look: the segmented time field, plus the DatePicker trigger, popup,
// calendar cells and time row; all obeying `controls.fieldEdge` and surface tokens.

import type { ResolvedControls } from "../../theme";
import {
  cornerClass,
  cx,
  fieldEdgeClasses,
  fieldGlassClasses,
  fieldHintClass,
  fieldHovers,
  focusClasses,
  POINTER_FILL,
  STATE_DISABLED,
} from "../core";

export type DateTimeFieldPart =
  | "container"
  | "trigger"
  | "face"
  | "segment"
  | "separator"
  | "popupSeparator"
  | "leading"
  | "value"
  | "placeholder"
  | "popup"
  | "backdrop"
  | "calendar"
  | "calendarHeader"
  | "calendarBody"
  | "calendarMonth"
  | "calendarRow"
  | "timeRow"
  | "timeField"
  | "timeLabel"
  | "weekday"
  | "day"
  | "dayLabel";
export type DateTimeFieldLookOptions = {
  invalid: boolean;
  /** Whether the popup is. */
  translucent: boolean;
  /** A material draws the field. */
  glass: boolean;
  /** The WGSL shader draws it: its view holds the content, so the layout moves to `face`. */
  shader: boolean;
};

const FIELD_LAYOUT = "flex-row items-center gap-(--space-control-gap) px-(--space-field-x) py-px";

export function dateTimeFieldLook(part: DateTimeFieldPart, o: DateTimeFieldLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx(
        "min-h-(--control-md) self-start",
        o.shader ? "flex-row" : FIELD_LAYOUT,
        o.glass ? fieldGlassClasses(c) : fieldEdgeClasses(c, { invalid: o.invalid, hover: fieldHovers(c) }),
        STATE_DISABLED,
      );
    case "trigger":
      return cx(
        "min-h-(--control-md) self-start",
        o.shader ? "flex-row" : FIELD_LAYOUT,
        o.glass ? fieldGlassClasses(c) : fieldEdgeClasses(c, { invalid: o.invalid, hover: true }),
        STATE_DISABLED,
      );
    case "face":
      return cx("grow self-stretch", FIELD_LAYOUT);
    case "segment":
      return cx(
        "rounded-(--radius) px-(--space-part-gap) font-mono tabular-nums",
        "text-foreground text-(length:--text-body) leading-(--text-body--line-height)",
        "focus:bg-primary focus:text-primary-foreground",
      );
    case "separator":
      return fieldHintClass(o.glass);
    case "popupSeparator":
      return "text-muted-foreground";
    case "leading":
      return cx("items-center justify-center", o.glass ? "text-foreground" : "text-muted-foreground");
    case "value":
      return "select-none flex-1 text-(length:--text-body) leading-(--text-body--line-height) text-foreground";
    case "placeholder":
      return cx(
        "flex-1 text-(length:--text-body) leading-(--text-body--line-height) select-none",
        fieldHintClass(o.glass),
      );
    case "popup":
      return cx(
        "rounded-(--radius-container) p-(--space-popup)",
        o.translucent
          ? "border-glass-rim overflow-hidden border-(length:--stroke-hairline)"
          : "bg-popover border-border border-(length:--stroke-hairline)",
        cornerClass(c),
      );
    case "backdrop":
      return "absolute inset-0";
    case "calendar":
      return "gap-(--space-control-gap)";
    case "calendarHeader":
      return "flex-row items-center justify-between gap-(--space-control-gap)";
    case "calendarBody":
    case "calendarMonth":
      return "gap-(--space-part-gap)";
    case "calendarRow":
      return "justify-between";
    case "timeRow":
      return "flex-row items-center justify-between gap-(--space-control-gap) px-(--space-menu-x) pt-(--space-control-gap) pb-(--space-part-gap)";
    case "timeField":
      return "flex-row items-center";
    case "timeLabel":
      return "text-(length:--text-label) leading-(--text-label--line-height) text-muted-foreground";
    case "weekday":
      return cx(
        "select-none",
        "text-muted-foreground text-(length:--text-caption) leading-(--text-caption--line-height)",
      );
    case "day":
      return cx(
        "group h-(--control-md) min-w-(--control-md) shrink-0 items-center justify-center rounded-(--radius) select-none",
        "text-foreground text-(length:--text-body) leading-(--text-body--line-height)",
        POINTER_FILL,
        // `DatePicker` takes no focus style for a day, so the double frame, which is one, becomes a plain ring here.
        c.focusStyle === "double"
          ? "focus-visible:ring-foreground focus-visible:ring-(length:--focus-ring-width) focus-visible:outline-none"
          : focusClasses(c),
        "selected:bg-primary selected:hover:bg-primary selected:active:bg-primary selected:text-primary-foreground",
        "data-today:border-primary data-today:border-(length:--stroke-hairline)",
        "data-outside:text-muted-foreground/60",
        STATE_DISABLED,
      );
    case "dayLabel":
      return cx(
        "select-none",
        "text-foreground text-(length:--text-body) leading-(--text-body--line-height)",
        "group-selected:text-primary-foreground",
        "group-data-outside:text-muted-foreground/60",
      );
  }
}
