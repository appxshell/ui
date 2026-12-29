// ListRow and ListGroup's look. The current row is marked by the theme's `listSelectedMark` (`tint` or `bar`).

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, focusClasses, POINTER_FILL, ROW_TEXT, STATE_DISABLED } from "../core";

export type ListRowPart =
  "group" | "container" | "indicator" | "leading" | "content" | "title" | "subtitle" | "trailing";
export type ListRowLookOptions = {
  /** The row takes a press. */
  pressable?: boolean;
};

export function listRowLook(part: ListRowPart, o: ListRowLookOptions, c: ResolvedControls): string {
  const bar = c.listSelectedMark === "bar";
  switch (part) {
    case "group":
      return "gap-(--space-row-gap) p-(--space-popup)";
    case "container":
      return cx(
        "group flex-row items-center gap-(--space-control-gap) rounded-(--radius) px-(--space-item-x) py-(--space-part-gap)",
        cornerClass(c),
        o.pressable &&
          cx(
            POINTER_FILL,
            bar
              ? "selected:bg-accent"
              : "selected:bg-selection selected:hover:bg-selection selected:active:bg-selection",
            focusClasses(c),
          ),
        STATE_DISABLED,
      );
    case "indicator":
      return bar
        ? "absolute inset-y-0 start-0 my-auto h-(--icon-md) w-(--focus-ring-width) rounded-full bg-transparent group-selected:bg-primary motion-safe:scale-y-0 motion-safe:group-selected:scale-y-100"
        : "";
    case "leading":
    case "trailing":
      return "flex-row items-center justify-center gap-(--space-control-gap) text-muted-foreground";
    case "content":
      return "flex-1 justify-center";
    case "title":
      return ROW_TEXT.label;
    case "subtitle":
      return ROW_TEXT.description;
  }
}
