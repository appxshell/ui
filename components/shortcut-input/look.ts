// ShortcutInput's look: field-styled shortcut recorder obeying `controls.fieldEdge`
// (`box`, `bevel`, `filled-underline`) with recording focus state and muted empty placeholder.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, fieldEdgeClasses, focusClasses, STATE_DISABLED } from "../core";

export type ShortcutInputPart = "input";
export type ShortcutInputVariant = "default" | "soft";
export type ShortcutInputLookOptions = {
  variant: ShortcutInputVariant;
  invalid: boolean;
};

function edge(o: ShortcutInputLookOptions, c: ResolvedControls): string {
  const curve = cornerClass(c);
  if (o.variant === "soft") {
    return cx(
      "rounded-(--input-radius) border-(length:--stroke-hairline)",
      curve,
      o.invalid ? "border-destructive bg-muted" : "bg-muted hover:bg-accent border-transparent",
    );
  }
  return fieldEdgeClasses(c, { invalid: o.invalid, hover: true });
}

export function shortcutInputLook(part: ShortcutInputPart, o: ShortcutInputLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "input":
      return cx(
        "min-h-(--control-md) w-full flex-row items-center justify-center px-(--space-control-x) py-1",
        "text-foreground font-mono text-(length:--text-body) leading-(--text-body--line-height) font-medium select-none",
        "data-empty:text-muted-foreground data-empty:font-sans data-empty:font-normal",
        "focus:border-primary-ink",
        edge(o, c),
        focusClasses(c, "self", o.invalid),
        STATE_DISABLED,
      );
  }
}
