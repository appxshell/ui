// Select's look: trigger surface obeying `controls.fieldEdge`, plus popup,
// search input, list container, group headers, option rows obeying `menuHighlight` & `menuSelectedMark`,
// cleanable clear button, mobile sheet backdrop, and empty state.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, fieldEdgeClasses, fieldGlassClasses, focusClasses, STATE_DISABLED } from "../core";

export type SelectPart =
  | "trigger"
  | "face"
  | "leading"
  | "value"
  | "placeholder"
  | "chevronWrap"
  | "clearButton"
  | "backdrop"
  | "popup"
  | "search"
  | "list"
  | "item"
  | "itemContent"
  | "itemPill"
  | "itemLabel"
  | "itemCheck"
  | "itemCheckRest"
  | "itemCheckFocused"
  | "groupHeader"
  | "empty";
export type SelectLookOptions = {
  invalid: boolean;
  /** Whether the popup is. */
  translucent: boolean;
  /** A material draws the trigger. */
  glass: boolean;
  /** The WGSL shader draws it: its view holds the content, so the layout moves to `face`. */
  shader: boolean;
};

function triggerEdge(o: SelectLookOptions, c: ResolvedControls): string {
  if (o.glass) return fieldGlassClasses(c);
  return fieldEdgeClasses(c, { invalid: o.invalid, hover: true });
}

const TRIGGER_LAYOUT = "flex-row items-center justify-between gap-(--space-control-gap) px-(--space-field-x) py-px";

export function selectLook(part: SelectPart, o: SelectLookOptions, c: ResolvedControls): string {
  const primaryHighlight = c.menuHighlight === "primary";
  const selectionHighlight = c.menuHighlight === "selection";
  const pillMark = c.menuSelectedMark === "pill";
  const curve = cornerClass(c);

  switch (part) {
    case "trigger":
      return cx(
        "min-h-(--control-md) w-full",
        o.shader ? "flex-row" : TRIGGER_LAYOUT,
        triggerEdge(o, c),
        focusClasses(c, "self", o.invalid),
        STATE_DISABLED,
      );
    case "face":
      return cx("grow self-stretch", TRIGGER_LAYOUT);
    case "leading":
      return "items-center justify-center";
    case "value":
      return "select-none flex-1 text-(length:--text-body) leading-(--text-body--line-height) text-foreground";
    case "placeholder":
      return cx(
        "flex-1 text-(length:--text-body) leading-(--text-body--line-height) select-none",
        // Muted text is made for the page, not for a picture.
        o.glass ? "text-foreground/75" : "text-muted-foreground",
      );
    case "chevronWrap":
      return "items-center justify-center";
    case "clearButton":
      return "items-center justify-center rounded-full hover:bg-accent active:bg-accent disabled:opacity-50";
    case "backdrop":
      return "absolute inset-0";
    case "popup":
      return cx(
        "rounded-(--popover-radius) p-1",
        o.translucent
          ? "border-glass-rim overflow-hidden border-(length:--stroke-hairline)"
          : "bg-popover border-border border-(length:--stroke-hairline)",
        curve,
      );
    case "search":
      return cx(
        "mb-1 w-full px-(--space-field-x)",
        "bg-muted/60 rounded-(--input-radius) border-(length:--stroke-hairline)",
        // A theme with a line around its fields draws one around this field too.
        c.glassFills?.light?.fieldLine ? "border-input/60" : "border-border/70",
        c.focusStyle === "halo"
          ? "focus:bg-background focus:border-primary-ink/50"
          : "focus:bg-background focus:border-primary-ink/70",
        curve,
        "text-foreground placeholder:text-muted-foreground",
      );
    case "list":
      return "gap-0.5";
    case "item":
      return cx(
        "group rounded-(--radius-control)",
        curve,
        primaryHighlight
          ? "focus:bg-primary"
          : selectionHighlight
            ? "selected:bg-selection/75 focus:bg-selection"
            : "selected:bg-accent/55 focus:bg-accent",
        STATE_DISABLED,
      );
    case "itemContent":
      return cx("relative flex-row items-center gap-(--space-control-gap)", pillMark ? "ps-3 pe-2" : "px-2");
    case "itemPill":
      return pillMark
        ? "hidden group-selected:flex absolute start-0.5 top-1.5 bottom-1.5 w-(--focus-ring-width) rounded-full bg-primary"
        : "";
    case "itemLabel":
      return cx(
        "text-popover-foreground flex-1 leading-tight select-none",
        primaryHighlight && "group-focus:text-primary-foreground",
      );
    case "itemCheck":
      return "hidden group-selected:flex items-center justify-center";
    case "itemCheckRest":
      return primaryHighlight ? "group-focus:hidden" : "";
    case "itemCheckFocused":
      return primaryHighlight ? "hidden group-focus:flex" : "hidden";
    case "groupHeader":
      return "px-2 pt-1.5 pb-0.5 text-(length:--text-caption) leading-(--text-caption--line-height) text-muted-foreground/80";
    case "empty":
      return "px-2 py-3 text-center text-(length:--text-detail) leading-(--text-detail--line-height) text-muted-foreground";
  }
}
