// Input's look: a well obeying `controls.fieldEdge`, or a flat muted one when it is read-only.

import type { ResolvedControls } from "../../theme";
import {
  cornerClass,
  cx,
  fieldButtonClass,
  fieldCornerClass,
  fieldEdgeClasses,
  fieldHovers,
  STATE_DISABLED,
  TYPE,
} from "../core";

export type InputPart = "container" | "input" | "placeholder" | "leading" | "trailing" | "button";
export type InputLookOptions = {
  multiline: boolean;
  invalid: boolean;
  readOnly: boolean;
};

function surfaceAndEdge(o: InputLookOptions, c: ResolvedControls): string {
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

function contentLayout(o: InputLookOptions): string {
  return cx(
    "flex-row gap-(--space-control-gap)",
    o.multiline ? "items-start px-(--space-control-x)" : "items-center px-(--space-field-x) py-px",
  );
}

export function inputLook(part: InputPart, o: InputLookOptions, c: ResolvedControls): string {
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
    case "button":
      return fieldButtonClass(c);
  }
}
