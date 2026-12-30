// DateTimeInput's look: the segmented time field, plus the DatePicker trigger, popup,
// calendar cells and time row; all obeying `controls.fieldEdge` and surface tokens.

import type { ResolvedControls } from "../../theme";
import {
  cx,
  FIELD_LAYOUT,
  FIELD_PLACEHOLDER,
  FIELD_VALUE,
  fieldEdgeClasses,
  fieldHovers,
  focusClasses,
  POINTER_FILL,
  STATE_DISABLED,
  surfaceCornerClass,
  TYPE,
} from "../core";

export type DateTimeInputPart =
  | "container"
  | "trigger"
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
export type DateTimeInputLookOptions = {
  invalid: boolean;
  open: boolean;
};

export function dateTimeInputLook(part: DateTimeInputPart, o: DateTimeInputLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx(
        "min-h-(--control-md) self-start",
        FIELD_LAYOUT,
        fieldEdgeClasses(c, { invalid: o.invalid, hover: fieldHovers(c) }),
        STATE_DISABLED,
      );
    case "trigger":
      return cx(
        "min-h-(--control-md) self-start",
        FIELD_LAYOUT,
        fieldEdgeClasses(c, { invalid: o.invalid, hover: !o.open }),
        STATE_DISABLED,
      );
    case "segment":
      return cx(
        "rounded-(--radius) px-(--space-part-gap) font-mono tabular-nums",
        "text-foreground",
        TYPE.body,
        "focus:bg-primary focus:text-primary-foreground",
      );
    case "separator":
      return "text-muted-foreground";
    case "popupSeparator":
      return "text-muted-foreground";
    case "leading":
      return cx("items-center justify-center", "text-muted-foreground");
    case "value":
      return FIELD_VALUE;
    case "placeholder":
      return FIELD_PLACEHOLDER;
    case "popup":
      return surfaceCornerClass(c, "container");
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
      // Hours stand left of the minutes in every language.
      return "flex-row items-center rtl:flex-row-reverse rtl:justify-end";
    case "timeLabel":
      return cx("text-muted-foreground", TYPE.label);
    case "weekday":
      return cx("select-none", "text-muted-foreground", TYPE.caption);
    case "day":
      return cx(
        // As wide as it is high however wide the sheet of a phone is, so a round day stays a circle.
        "group h-(--control-md) min-w-(--control-md) flex-none items-center justify-center rounded-(--button-radius) select-none",
        "text-foreground",
        TYPE.body,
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
        "text-foreground",
        TYPE.body,
        "group-selected:text-primary-foreground",
        "group-data-outside:text-muted-foreground/60",
      );
  }
}
