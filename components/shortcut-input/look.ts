// ShortcutInput's look: a shortcut recorder drawn as a field, on glass or with the theme's `controls.fieldEdge`, with recording focus state and muted empty placeholder.

import type { ResolvedControls } from "../../theme";
import { cx, fieldEdgeClasses, fieldGlassClasses, fieldHovers, STATE_DISABLED } from "../core";

export type ShortcutInputPart = "container" | "face" | "input";
export type ShortcutInputLookOptions = {
  invalid: boolean;
  /** A material draws the recorder. */
  glass: boolean;
};

function edge(o: ShortcutInputLookOptions, c: ResolvedControls): string {
  if (o.glass) return fieldGlassClasses(c);
  return fieldEdgeClasses(c, { invalid: o.invalid, hover: fieldHovers(c) });
}

export function shortcutInputLook(part: ShortcutInputPart, o: ShortcutInputLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx("min-h-(--control-md) w-full flex-row overflow-hidden", edge(o, c), STATE_DISABLED);
    case "face":
      return "grow self-stretch flex-row";
    case "input":
      return cx(
        "flex-1 flex-row items-center justify-center self-stretch overflow-hidden px-(--space-field-x) py-px whitespace-nowrap outline-none",
        "text-foreground font-mono text-(length:--text-body) leading-(--text-body--line-height) font-medium select-none",
        "data-empty:font-sans data-empty:font-normal",
        // Muted text is made for the page, not for a picture.
        o.glass ? "data-empty:text-foreground/75" : "data-empty:text-muted-foreground",
      );
  }
}
