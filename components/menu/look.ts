// Menu's look: anchored popup or bottom sheet menu, command rows with hover/focus/destructive/checked states,
// group labels, shortcuts, submenu triggers, separators and touch grabber.

import type { ResolvedControls } from "../../theme";
import {
  cornerClass,
  cx,
  GRABBER_BAR,
  POINTER_FILL,
  POPUP_HEADING,
  POPUP_PILL,
  POPUP_SEPARATOR,
  POPUP_TITLE,
  popupShortcutClass,
  STATE_DISABLED,
  surfaceCornerClass,
  TYPE,
} from "../core";

export type MenuPart =
  | "popup"
  | "backdrop"
  | "grabber"
  | "grabberBar"
  | "title"
  | "list"
  | "item"
  | "itemPill"
  | "itemGlyph"
  | "itemGlyphLit"
  | "itemLabel"
  | "itemShortcut"
  | "label"
  | "separator"
  | "submenuBack";

export function menuLook(part: MenuPart, _o: Record<string, never>, c: ResolvedControls): string {
  const primaryHighlight = c.menuHighlight === "primary";
  const selectionHighlight = c.menuHighlight === "selection";
  const pillMark = c.menuSelectedMark === "pill";
  const curve = cornerClass(c);
  switch (part) {
    case "popup":
      return surfaceCornerClass(c, "container");
    // nsh/base scrolls what is in the popup, so a gap of the popup would not reach the rows.
    case "list":
      return "gap-(--space-row-gap)";
    case "backdrop":
      return "absolute inset-0";
    case "grabber":
      return "items-center justify-center py-(--space-control-gap)";
    case "grabberBar":
      return GRABBER_BAR;
    case "title":
      return POPUP_TITLE;
    case "item":
      return cx(
        "group relative flex-row items-center gap-(--space-control-gap)",
        "rounded-(--radius)",
        curve,
        primaryHighlight
          ? "hover:bg-primary focus:bg-primary active:bg-primary"
          : selectionHighlight
            ? "hover:bg-selection focus:bg-selection active:bg-selection"
            : cx("focus:bg-accent", POINTER_FILL),
        "data-destructive:hover:bg-destructive-subtle data-destructive:focus:bg-destructive-subtle",
        STATE_DISABLED,
      );
    case "itemPill":
      return pillMark ? POPUP_PILL : "";
    // A glyph is painted in one color, so a row lit in the primary color shows a second one in place of the first.
    case "itemGlyph":
      return cx(
        "items-center justify-center",
        primaryHighlight && "group-hover:hidden group-focus:hidden group-data-destructive:flex",
      );
    case "itemGlyphLit":
      return primaryHighlight
        ? "hidden items-center justify-center group-hover:flex group-focus:flex group-data-destructive:hidden"
        : "hidden";
    case "itemLabel":
      return cx(
        "text-popover-foreground flex-1 select-none",
        TYPE.body,
        primaryHighlight && "group-hover:text-primary-foreground group-focus:text-primary-foreground",
        "group-data-destructive:text-destructive-ink",
      );
    case "itemShortcut":
      return cx(popupShortcutClass(c), primaryHighlight && "group-hover:text-primary-foreground");
    case "label":
      return POPUP_HEADING;
    case "separator":
      return POPUP_SEPARATOR;
    case "submenuBack":
      return cx(
        "flex-row items-center gap-(--space-control-gap) py-(--space-part-gap)",
        "border-line border-b-(length:--stroke-hairline)",
      );
  }
}
