// DateTimeField's look: the segmented time field, plus the DatePicker trigger, popup,
// calendar cells and time row; all obeying `controls.fieldEdge` and surface tokens.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, fieldEdgeClasses, fieldGlassClasses, focusClasses, STATE_DISABLED } from "../core";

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
        o.glass ? fieldGlassClasses(c) : fieldEdgeClasses(c, { invalid: o.invalid }),
        STATE_DISABLED,
      );
    case "trigger":
      return cx(
        "min-h-(--control-md) self-start",
        o.shader ? "flex-row" : FIELD_LAYOUT,
        o.glass ? fieldGlassClasses(c) : fieldEdgeClasses(c, { invalid: o.invalid, hover: true }),
        focusClasses(c, "self", o.invalid),
        STATE_DISABLED,
      );
    case "face":
      return cx("grow self-stretch", FIELD_LAYOUT);
    case "segment":
      return cx(
        "rounded-(--radius-control) px-1 font-mono tabular-nums",
        "text-foreground text-(length:--text-body) leading-(--text-body--line-height)",
        "focus:bg-primary focus:text-primary-foreground",
      );
    case "separator":
      // Muted text is made for the page, not for a picture.
      return o.glass ? "text-foreground/75" : "text-muted-foreground";
    case "popupSeparator":
      return "text-muted-foreground";
    case "leading":
      return cx("items-center justify-center", o.glass ? "text-foreground" : "text-muted-foreground");
    case "value":
      return "select-none flex-1 text-(length:--text-body) leading-(--text-body--line-height) text-foreground";
    case "placeholder":
      return cx(
        "flex-1 text-(length:--text-body) leading-(--text-body--line-height) select-none",
        o.glass ? "text-foreground/75" : "text-muted-foreground",
      );
    case "popup":
      return cx(
        "rounded-(--popover-radius) p-2",
        o.translucent
          ? "border-glass-rim overflow-hidden border-(length:--stroke-hairline)"
          : "bg-popover border-border border-(length:--stroke-hairline)",
        cornerClass(c),
      );
    case "backdrop":
      return "absolute inset-0";
    case "calendar":
      return "gap-2";
    case "calendarHeader":
      return "flex-row items-center justify-between gap-2";
    case "calendarBody":
      return "gap-1";
    case "calendarMonth":
      return "gap-1";
    case "calendarRow":
      return "justify-between";
    case "timeRow":
      return "flex-row items-center justify-between gap-2 px-1 pt-2";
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
        "group h-(--control-md) min-w-(--control-md) shrink-0 items-center justify-center rounded-(--radius-control) select-none",
        "text-foreground text-(length:--text-body) leading-(--text-body--line-height)",
        "hover:bg-accent",
        "focus-visible:ring-ring focus-visible:ring-(length:--focus-ring-width) focus-visible:outline-none",
        "selected:bg-primary selected:text-primary-foreground",
        "data-today:border-primary data-today:border-(length:--stroke-hairline) data-today:font-semibold",
        "data-outside:text-muted-foreground/60",
        "disabled:text-muted-foreground disabled:opacity-40",
      );
    case "dayLabel":
      return cx(
        "select-none",
        "text-foreground text-(length:--text-body) leading-(--text-body--line-height)",
        "group-selected:text-primary-foreground",
        "group-data-today:font-semibold",
        "group-data-outside:text-muted-foreground/60",
        "group-disabled:text-muted-foreground",
      );
  }
}
