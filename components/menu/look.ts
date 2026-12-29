// Menu's look: anchored popup or bottom sheet menu, command rows with hover/focus/destructive/checked states,
// group labels, shortcuts, submenu triggers, separators and touch grabber.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, GRABBER_BAR, POINTER_FILL, POPUP_HEADING, popupClass, STATE_DISABLED, TYPE } from "../core";

export type MenuPart =
  | "popup"
  | "backdrop"
  | "grabber"
  | "grabberBar"
  | "item"
  | "itemPill"
  | "itemIcon"
  | "itemLabel"
  | "itemShortcut"
  | "itemCheck"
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
      return cx("gap-(--space-row-gap)", popupClass(c));
    case "backdrop":
      return "absolute inset-0";
    case "grabber":
      return "items-center justify-center py-(--space-control-gap)";
    case "grabberBar":
      return GRABBER_BAR;
    case "item":
      return cx(
        "group flex-row items-center gap-(--space-control-gap) px-(--space-menu-x)",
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
      return pillMark ? "h-(--icon-sm) w-(--focus-ring-width) rounded-full bg-primary" : "";
    case "itemIcon":
      return cx(
        "text-muted-foreground group-data-destructive:text-destructive-ink items-center justify-center",
        primaryHighlight && "group-hover:text-primary-foreground group-focus:text-primary-foreground",
      );
    case "itemLabel":
      return cx(
        "text-popover-foreground flex-1 select-none",
        TYPE.body,
        primaryHighlight && "group-hover:text-primary-foreground group-focus:text-primary-foreground",
        "group-data-destructive:text-destructive-ink",
      );
    case "itemShortcut":
      return cx(
        "text-muted-foreground font-mono select-none",
        TYPE.caption,
        primaryHighlight && "group-hover:text-primary-foreground/80 group-focus:text-primary-foreground/80",
      );
    case "itemCheck":
      return "items-center justify-center";
    case "label":
      return cx("px-(--space-menu-x)", POPUP_HEADING);
    case "separator":
      return "my-(--space-part-gap) h-(--stroke-hairline) bg-line";
    case "submenuBack":
      return cx(
        "flex-row items-center gap-(--space-control-gap) px-(--space-menu-x) py-(--space-part-gap)",
        "border-line border-b-(length:--stroke-hairline)",
      );
  }
}
