// The look of Select and Combobox: a field obeying `controls.fieldEdge`, its popup, search input and list, group
// headers, clear button, mobile sheet backdrop, and the chips of several chosen values.

import type { ResolvedControls } from "../../theme";
import {
  cornerClass,
  cx,
  FIELD_LAYOUT,
  FIELD_PLACEHOLDER,
  FIELD_VALUE,
  fieldEdgeClasses,
  focusClasses,
  POINTER_FILL,
  POPUP_HEADING,
  popupClass,
  STATE_DISABLED,
  TYPE,
} from "../core";

export type SelectPart =
  | "trigger"
  | "leading"
  | "value"
  | "placeholder"
  | "chevronWrap"
  | "clearButton"
  | "backdrop"
  | "popup"
  | "search"
  | "list"
  | "groupHeader"
  | "chips"
  | "chip"
  | "chipLabel"
  | "chipRemove"
  | "input";
export type SelectLookOptions = {
  invalid: boolean;
  open: boolean;
  /** It takes several values, whose chips may need more than one line. */
  multiple?: boolean;
};

function triggerEdge(o: SelectLookOptions, c: ResolvedControls): string {
  return fieldEdgeClasses(c, { invalid: o.invalid, hover: !o.open, multiline: o.multiple });
}

export function selectLook(part: SelectPart, o: SelectLookOptions, c: ResolvedControls): string {
  const curve = cornerClass(c);

  switch (part) {
    case "trigger":
      return cx("min-h-(--control-md) w-full justify-between", FIELD_LAYOUT, triggerEdge(o, c), STATE_DISABLED);
    case "leading":
      return "items-center justify-center";
    case "value":
      return FIELD_VALUE;
    case "placeholder":
      return FIELD_PLACEHOLDER;
    case "chevronWrap":
      return "items-center justify-center";
    case "clearButton":
      return cx("items-center justify-center rounded-full", POINTER_FILL, STATE_DISABLED);
    case "backdrop":
      return "absolute inset-0";
    case "popup":
      return popupClass(c);
    case "search":
      return cx(
        // A row like the options below it, with their corners and, by `selectPopupMetrics`, their text inset.
        "mb-(--space-popup) w-full rounded-(--radius)",
        "bg-muted/60 border-line border-(length:--stroke-hairline) text-(length:--text-body)",
        c.focusStyle === "halo" ? "focus:border-primary-ink/50" : "focus:border-primary-ink/70",
        curve,
        "text-foreground placeholder:text-muted-foreground",
      );
    case "list":
      return "gap-(--space-row-gap)";
    case "groupHeader":
      return POPUP_HEADING;
    // The chosen values of a Combobox that takes several, on as many lines as they need.
    case "chips":
      return "shrink flex-row flex-wrap items-center gap-(--space-part-gap) py-(--space-part-gap)";
    case "chip":
      return "bg-selection max-w-full flex-row items-center gap-(--space-part-gap) rounded-full px-(--space-control-gap)";
    case "chipLabel":
      return cx("text-foreground shrink select-none", TYPE.detail);
    case "chipRemove":
      return cx("shrink-0 items-center justify-center rounded-full", POINTER_FILL, focusClasses(c));
    // The chips beside it leave it room to type in.
    case "input":
      return cx("text-foreground placeholder:text-muted-foreground min-w-(--control-sm) flex-1", TYPE.body);
  }
}
