// TextField's look: `default` (obeying `controls.fieldEdge`), `soft` (muted fill without resting stroke),
// and `ghost` (borderless inline entry).

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, fieldEdgeClasses, STATE_DISABLED } from "../core";

export type TextFieldPart = "container" | "input" | "placeholder" | "leading" | "trailing";
export type TextFieldVariant = "default" | "soft" | "ghost";
export type TextFieldLookOptions = {
  variant: TextFieldVariant;
  multiline: boolean;
  invalid: boolean;
  readOnly: boolean;
};

function surfaceAndEdge(o: TextFieldLookOptions, c: ResolvedControls): string {
  const curve = cornerClass(c);
  if (o.readOnly) {
    return c.fieldEdge === "filled-underline"
      ? "bg-muted rounded-t-(--input-radius) border-transparent"
      : cx("bg-muted rounded-(--input-radius) border-transparent", curve);
  }
  if (o.variant === "soft") {
    return cx(
      "bg-muted rounded-(--input-radius) border-(length:--stroke-control)",
      curve,
      o.invalid ? "border-destructive" : "border-transparent",
    );
  }
  if (o.variant === "ghost") {
    return cx(
      "hover:bg-accent/50 rounded-(--input-radius) border-(length:--stroke-control) bg-transparent",
      curve,
      o.invalid ? "border-destructive" : "hover:border-border border-transparent",
    );
  }
  return fieldEdgeClasses(c, { invalid: o.invalid, hover: c.fieldEdge === "bevel-underline" });
}

export function textFieldLook(part: TextFieldPart, o: TextFieldLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx(
        "flex-row gap-(--space-control-gap) px-(--space-control-x)",
        o.multiline ? "min-h-(--control-md) items-start py-1" : "min-h-(--control-md) items-center py-0.5",
        surfaceAndEdge(o, c),
        STATE_DISABLED,
      );
    case "input":
      return "flex-1 self-stretch text-(length:--text-body) leading-(--text-body--line-height) text-foreground";
    case "placeholder":
      return "placeholder:text-muted-foreground";
    case "leading":
    case "trailing":
      return "items-center justify-center text-muted-foreground";
  }
}
