// Tree's look: rows as in a ListGroup, indented under the item that holds them.

import type { ResolvedControls } from "../../theme";
import {
  cornerClass,
  currentRowBarClass,
  currentRowClass,
  cx,
  focusClasses,
  ROW_TEXT,
  STATE_DISABLED,
  TYPE,
} from "../core";

export type TreePart =
  "container" | "list" | "item" | "content" | "indicator" | "chevron" | "leading" | "label" | "trailing" | "empty";

export function treeLook(part: TreePart, _o: Record<string, never>, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx("rounded-(--radius)", cornerClass(c), focusClasses(c));
    case "list":
      // nsh/base puts no gap between the rows, so each has it below itself; the padding leaves out that of the last one.
      return "px-(--space-popup) pt-(--space-popup) pb-[calc(var(--space-popup)-var(--space-row-gap))]";
    case "item":
      return cx(
        "group focus:bg-accent mb-(--space-row-gap) rounded-(--radius)",
        cornerClass(c),
        currentRowClass(c),
        // The row under the pointer is also the one at the keys: a chosen one keeps its color there, as elsewhere.
        c.listSelectedMark !== "bar" && "selected:focus:bg-selection",
        STATE_DISABLED,
      );
    case "content":
      return "flex-row items-center gap-(--space-control-gap) px-(--space-item-x) py-(--space-part-gap)";
    case "indicator":
      return currentRowBarClass(c);
    case "chevron":
      return "items-center justify-center group-aria-expanded:rotate-90 rtl:group-aria-expanded:-rotate-90";
    case "leading":
    case "trailing":
      return "flex-row items-center justify-center gap-(--space-control-gap) text-muted-foreground";
    case "label":
      return cx("flex-1", ROW_TEXT.label);
    case "empty":
      return cx("text-muted-foreground px-(--space-item-x) py-(--space-control-gap)", TYPE.detail);
  }
}
