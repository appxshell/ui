// ShortcutInput's look: a shortcut recorder drawn as a field, with the theme's `controls.fieldEdge`, with recording focus state and muted empty placeholder.

import type { ResolvedControls } from "../../theme";
import { cx, fieldEdgeClasses, fieldHovers, STATE_DISABLED, TYPE } from "../core";

export type ShortcutInputPart = "container" | "input";
export type ShortcutInputLookOptions = {
  invalid: boolean;
};

function edge(o: ShortcutInputLookOptions, c: ResolvedControls): string {
  return fieldEdgeClasses(c, { invalid: o.invalid, hover: fieldHovers(c) });
}

export function shortcutInputLook(part: ShortcutInputPart, o: ShortcutInputLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx("min-h-(--control-md) w-full flex-row overflow-hidden", edge(o, c), STATE_DISABLED);
    case "input":
      return cx(
        "flex-1 flex-row items-center justify-center self-stretch overflow-hidden px-(--space-field-x) py-px whitespace-nowrap outline-none",
        "text-foreground font-mono font-medium select-none",
        TYPE.body,
        "data-empty:font-sans data-empty:font-normal",
        "data-empty:text-muted-foreground",
      );
  }
}
