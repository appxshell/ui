// Menu's look: anchored popup or bottom sheet menu, command rows with hover/focus/destructive/checked states,
// group labels, shortcuts, submenu triggers, separators and touch grabber.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, STATE_DISABLED } from "../core";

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

export type MenuLookOptions = {
  translucent?: boolean;
};

export function menuLook(part: MenuPart, o: MenuLookOptions, c: ResolvedControls): string {
  const primaryHighlight = c.menuHighlight === "primary";
  const selectionHighlight = c.menuHighlight === "selection";
  const pillMark = c.menuSelectedMark === "pill";
  const curve = cornerClass(c);
  switch (part) {
    case "popup":
      return cx(
        "gap-0.5 rounded-(--popover-radius) p-1",
        o.translucent
          ? "border-glass-rim overflow-hidden border-(length:--stroke-hairline)"
          : "bg-popover border-border border-(length:--stroke-hairline)",
        curve,
      );
    case "backdrop":
      return "absolute inset-0";
    case "grabber":
      return "items-center justify-center py-2";
    case "grabberBar":
      return "rounded-full bg-border";
    case "item":
      return cx(
        "group flex-row items-center gap-(--space-control-gap) px-2",
        "rounded-(--radius-control)",
        curve,
        primaryHighlight
          ? "hover:bg-primary focus:bg-primary active:bg-primary"
          : selectionHighlight
            ? "hover:bg-selection focus:bg-selection active:bg-selection"
            : "hover:bg-accent focus:bg-accent active:bg-accent",
        "data-destructive:hover:bg-destructive-subtle data-destructive:focus:bg-destructive-subtle",
        STATE_DISABLED,
      );
    case "itemPill":
      return pillMark ? "h-(--icon-sm) w-(--focus-ring-width) rounded-full bg-primary" : "";
    case "itemIcon":
      return cx(
        "text-muted-foreground group-data-destructive:text-destructive items-center justify-center",
        primaryHighlight && "group-hover:text-primary-foreground group-focus:text-primary-foreground",
      );
    case "itemLabel":
      return cx(
        "text-popover-foreground flex-1 text-(length:--text-body) leading-(--text-body--line-height) select-none",
        primaryHighlight && "group-hover:text-primary-foreground group-focus:text-primary-foreground",
        "group-data-destructive:text-destructive",
      );
    case "itemShortcut":
      return cx(
        "text-muted-foreground font-mono text-(length:--text-caption) leading-(--text-caption--line-height) select-none",
        primaryHighlight && "group-hover:text-primary-foreground/80 group-focus:text-primary-foreground/80",
      );
    case "itemCheck":
      return "items-center justify-center";
    case "label":
      return "px-(--space-item-x) pt-2 pb-1 text-(length:--text-caption) leading-(--text-caption--line-height) text-muted-foreground";
    case "separator":
      return "my-1 h-(--stroke-hairline) bg-line";
    case "submenuBack":
      return cx(
        "flex-row items-center gap-(--space-control-gap) px-(--space-item-x) py-1.5",
        "border-line border-b-(length:--stroke-hairline)",
      );
  }
}
