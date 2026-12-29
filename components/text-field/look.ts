// TextField's look: a well obeying `controls.fieldEdge`, or a flat muted one when it is read-only.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, fieldCornerClass, fieldEdgeClasses, fieldHovers, STATE_DISABLED, TYPE } from "../core";

export type TextFieldPart = "container" | "input" | "placeholder" | "leading" | "trailing";
export type TextFieldLookOptions = {
  multiline: boolean;
  invalid: boolean;
  readOnly: boolean;
};

function surfaceAndEdge(o: TextFieldLookOptions, c: ResolvedControls): string {
  if (o.readOnly) {
    return c.fieldEdge === "filled-underline"
      ? "bg-muted rounded-t-(--input-radius) border-transparent"
      : cx("bg-muted border-transparent", fieldCornerClass(o.multiline), cornerClass(c));
  }
  return fieldEdgeClasses(c, {
    invalid: o.invalid,
    hover: fieldHovers(c),
    multiline: o.multiline,
  });
}

function contentLayout(o: TextFieldLookOptions): string {
  return cx(
    "flex-row gap-(--space-control-gap)",
    o.multiline
      ? "items-start px-(--space-control-x) py-(--space-part-gap)"
      : "items-center px-(--space-field-x) py-px",
  );
}

export function textFieldLook(part: TextFieldPart, o: TextFieldLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx("min-h-(--control-md)", contentLayout(o), surfaceAndEdge(o, c), STATE_DISABLED);
    case "input":
      return cx("text-foreground flex-1 self-stretch", TYPE.body);
    case "placeholder":
      return "placeholder:text-muted-foreground";
    case "leading":
    case "trailing":
      return cx("items-center justify-center", "text-muted-foreground");
  }
}
