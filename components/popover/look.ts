// Popover's look: anchored float panel reading popover surface, hairline edge, radius and header typography.

import type { ResolvedControls } from "../../theme";
import { cx, FLOAT_SURFACE, FLOAT_TEXT, surfaceCornerClass } from "../core";

export type PopoverPart = "popup" | "header" | "title" | "description" | "body";

export function popoverLook(part: PopoverPart, _o: Record<string, never>, c: ResolvedControls): string {
  switch (part) {
    case "popup":
      return cx("gap-(--space-control-gap) p-(--space-container)", FLOAT_SURFACE, surfaceCornerClass(c, "container"));
    case "header":
      return "gap-(--space-row-gap)";
    case "title":
      return FLOAT_TEXT.title;
    case "description":
      return FLOAT_TEXT.description;
    case "body":
      return "gap-(--space-control-gap)";
  }
}
