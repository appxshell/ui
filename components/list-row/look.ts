// ListRow's look: list row obeying `controls.listSelectedMark` (`tint`, `bar`, or `capsule`).

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, focusClasses, STATE_DISABLED } from "../core";

export type ListRowPart =
  "dragWrap" | "container" | "indicator" | "leading" | "content" | "title" | "subtitle" | "trailing" | "accessory";

export function listRowLook(part: ListRowPart, _o: Record<string, never>, c: ResolvedControls): string {
  const leadingBar = c.listSelectedMark === "bar";
  const capsuleRow = c.listSelectedMark === "capsule";
  switch (part) {
    case "dragWrap":
      return cx(
        capsuleRow ? "rounded-full" : cx("rounded-(--radius-control)", cornerClass(c)),
        "data-drag-over:bg-selection data-dragging:opacity-40",
      );
    case "container":
      return cx(
        "group mx-(--space-item-inset) flex-row items-center gap-(--space-control-gap) px-(--space-item-x) py-1",
        capsuleRow ? "rounded-full px-(--space-container)" : cx("rounded-(--radius-control)", cornerClass(c)),
        "hover:bg-accent active:bg-accent",
        leadingBar ? "selected:bg-accent" : "selected:bg-selection",
        focusClasses(c, "self"),
        STATE_DISABLED,
      );
    case "indicator":
      return leadingBar
        ? "h-(--icon-md) w-(--focus-ring-width) rounded-full bg-transparent group-selected:bg-primary motion-safe:scale-y-0 motion-safe:group-selected:scale-y-100"
        : "";
    case "content":
      return "flex-1 justify-center";
    case "title":
      return "select-none text-(length:--text-body) leading-(--text-body--line-height) text-foreground";
    case "subtitle":
      return "select-none text-(length:--text-detail) leading-(--text-detail--line-height) text-muted-foreground";
    case "leading":
    case "trailing":
    case "accessory":
      return "items-center justify-center text-muted-foreground";
  }
}
