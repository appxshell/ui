// ListRow's look: classes for each part from tokens and the style switches.

import type { Switches } from "../../styles";
import { cx } from "../core";

export type ListRowPart = "container" | "leading" | "content" | "title" | "subtitle" | "trailing" | "accessory";

export function listRowLook(part: ListRowPart, _options: Record<string, never>, s: Switches): string {
  switch (part) {
    case "container":
      return cx(
        "mx-(--space-item-inset) flex-row items-center gap-(--space-control-gap) px-(--space-item-x) py-1",
        "corner-squircle min-h-(--control-lg) rounded-(--radius-control)",
        "hover:bg-accent active:bg-accent selected:bg-selection",
        s.focus === "ring"
          ? "focus-visible:ring-ring focus-visible:ring-(length:--focus-ring-width)"
          : "focus-visible:border-ring border-b-(length:--focus-ring-width) border-transparent",
        "disabled:opacity-50 motion-safe:transition-colors",
      );
    case "content":
      return "flex-1 justify-center";
    case "title":
      return "text-(length:--text-body) leading-(--text-body--line-height) text-foreground";
    case "subtitle":
      return "text-(length:--text-detail) leading-(--text-detail--line-height) text-muted-foreground";
    case "leading":
    case "trailing":
    case "accessory":
      return "items-center justify-center text-muted-foreground";
  }
}
