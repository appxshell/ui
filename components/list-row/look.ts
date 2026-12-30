// ListRow and ListGroup's look. The current row is marked by the theme's `listSelectedMark` (`tint` or `bar`).

import type { ResolvedControls } from "../../theme";
import {
  cornerClass,
  currentRowBarClass,
  currentRowClass,
  cx,
  focusClasses,
  ROW_TEXT,
  STATE_DISABLED,
  STATE_DRAGGING,
} from "../core";

export type ListRowPart =
  | "group"
  | "container"
  | "indicator"
  | "leading"
  | "content"
  | "title"
  | "subtitle"
  | "trailing"
  | "dragBox"
  | "dropLine"
  | "dragPreview";
/** Where what is dragged would land: a line in the gap beside the row, or an outline around the row that takes it. */
export type ListRowDropMark = "before" | "after" | "into";
export type ListRowLookOptions = {
  /** The row takes a press. */
  pressable?: boolean;
  dropMark?: ListRowDropMark;
};

export function listRowLook(part: ListRowPart, o: ListRowLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "group":
      return "gap-(--space-row-gap) p-(--space-popup)";
    case "container":
      return cx(
        "group flex-row items-center gap-(--space-control-gap) rounded-(--radius) px-(--space-item-x) py-(--space-part-gap)",
        cornerClass(c),
        o.pressable && cx(currentRowClass(c), focusClasses(c)),
        STATE_DISABLED,
      );
    case "indicator":
      return currentRowBarClass(c);
    case "leading":
    case "trailing":
      return "flex-row items-center justify-center gap-(--space-control-gap) text-muted-foreground";
    case "content":
      return "flex-1 justify-center";
    case "title":
      return ROW_TEXT.label;
    case "subtitle":
      return ROW_TEXT.description;
    case "dragBox":
      return cx(
        "rounded-(--radius)",
        cornerClass(c),
        // An outline, as a card that takes a drop has, because a row has no line to color.
        o.dropMark === "into" && "outline-primary-ink outline-2",
        STATE_DRAGGING,
      );
    case "dropLine":
      return cx(
        "bg-primary-ink pointer-events-none absolute inset-x-0 h-(--space-row-gap) rounded-full",
        o.dropMark === "before" ? "bottom-full" : "top-full",
      );
    case "dragPreview":
      return cx("rounded-(--radius) px-(--space-item-x) py-(--space-part-gap)", cornerClass(c));
  }
}
