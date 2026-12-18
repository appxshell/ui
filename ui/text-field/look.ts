// TextField's look: classes for each part from tokens, component overrides and the style switches.

import type { Switches } from "../../styles";
import { cx } from "../core";

export type TextFieldPart = "container" | "input" | "placeholder" | "leading" | "trailing";
export type TextFieldSize = "sm" | "md" | "lg";
export type TextFieldLookOptions = {
  size: TextFieldSize;
  multiline: boolean;
  invalid: boolean;
  readOnly: boolean;
};

const HEIGHT: Record<TextFieldSize, string> = {
  sm: "h-(--control-sm)",
  md: "h-(--control-md)",
  lg: "h-(--control-lg)",
};

const MIN_HEIGHT: Record<TextFieldSize, string> = {
  sm: "min-h-(--control-sm)",
  md: "min-h-(--control-md)",
  lg: "min-h-(--control-lg)",
};

function edge(o: TextFieldLookOptions, s: Switches): string {
  if (o.readOnly) return "border-transparent";
  const color = o.invalid ? "border-destructive" : "border-input";
  return s["field-edge"] === "box"
    ? cx("border-(length:--stroke-control) rounded-(--input-radius) corner-squircle", color)
    : cx("border-b-(length:--stroke-control)", color);
}

function focus(o: TextFieldLookOptions, s: Switches): string {
  if (o.readOnly) return "";
  const color = o.invalid ? "destructive" : "ring";
  return s.focus === "ring"
    ? cx(
        "focus-within:ring-(length:--focus-ring-width)",
        color === "ring" ? "focus-within:ring-ring" : "focus-within:ring-destructive",
      )
    : cx(
        "focus-within:border-b-(length:--focus-ring-width)",
        color === "ring" ? "focus-within:border-ring" : "focus-within:border-destructive",
      );
}

export function textFieldLook(part: TextFieldPart, o: TextFieldLookOptions, s: Switches): string {
  switch (part) {
    case "container":
      return cx(
        "flex-row gap-(--space-control-gap) px-(--space-control-x)",
        o.multiline ? cx("items-start py-1", MIN_HEIGHT[o.size]) : cx("items-center", HEIGHT[o.size]),
        o.readOnly ? "bg-muted" : "bg-background",
        edge(o, s),
        focus(o, s),
        s["control-inset"] === "inset" && !o.readOnly && "inset-shadow-2xs",
        "disabled:opacity-50",
      );
    case "input":
      return cx(
        "flex-1 self-stretch text-(length:--text-body) leading-(--text-body--line-height) text-foreground",
        "caret-primary-ink selection:bg-selection",
      );
    case "placeholder":
      return "placeholder:text-muted-foreground";
    case "leading":
    case "trailing":
      return "items-center justify-center text-muted-foreground";
  }
}
