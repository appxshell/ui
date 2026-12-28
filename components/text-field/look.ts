// TextField's look: a well obeying `controls.fieldEdge`, or a flat muted one when it is read-only.

import type { ResolvedControls } from "../../theme";
import {
  cornerClass,
  cx,
  fieldCornerClass,
  fieldEdgeClasses,
  fieldGlassClasses,
  fieldHovers,
  STATE_DISABLED,
} from "../core";

export type TextFieldPart = "container" | "face" | "input" | "placeholder" | "leading" | "trailing";
export type TextFieldLookOptions = {
  multiline: boolean;
  invalid: boolean;
  readOnly: boolean;
  /** A material draws the field. */
  glass: boolean;
  /** The WGSL shader draws it: its view holds the content, so the layout moves to `face`. */
  shader: boolean;
};

function surfaceAndEdge(o: TextFieldLookOptions, c: ResolvedControls): string {
  if (o.glass) return fieldGlassClasses(c, o.multiline);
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
      return cx("min-h-(--control-md)", o.shader ? "flex-row" : contentLayout(o), surfaceAndEdge(o, c), STATE_DISABLED);
    case "face":
      return cx("grow self-stretch", contentLayout(o));
    case "input":
      return "flex-1 self-stretch text-(length:--text-body) leading-(--text-body--line-height) text-foreground";
    case "placeholder":
      // Muted text is made for the page, not for a picture.
      return o.glass ? "placeholder:text-foreground/75" : "placeholder:text-muted-foreground";
    case "leading":
    case "trailing":
      return cx("items-center justify-center", o.glass ? "text-foreground" : "text-muted-foreground");
  }
}
