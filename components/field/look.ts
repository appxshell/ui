// Field's look: vertical, horizontal and responsive layouts, invalid/disabled states, and FieldSet grouping.

import type { ResolvedControls } from "../../theme";
import { cx } from "../core";

export type FieldPart =
  "container" | "header" | "labelRow" | "control" | "label" | "required" | "description" | "error" | "set" | "legend";
export type FieldOrientation = "vertical" | "horizontal" | "responsive";
export type FieldLookOptions = {
  horizontal: boolean;
  invalid: boolean;
  disabled: boolean;
};

export function fieldLook(part: FieldPart, o: FieldLookOptions, _c: ResolvedControls): string {
  switch (part) {
    case "container":
      return o.horizontal ? "flex-row items-start justify-between gap-(--space-container-gap)" : "flex-col gap-1";
    case "header":
      return cx(o.horizontal ? "flex-1 gap-0.5 pt-1" : "flex-row items-center gap-1");
    case "labelRow":
      return "flex-row items-center gap-1";
    case "control":
      return cx(o.horizontal ? "flex-1 gap-1" : "gap-1");
    case "label":
      return cx(
        "text-(length:--text-label) leading-(--text-label--line-height)",
        o.invalid ? "text-destructive" : "text-foreground",
        o.disabled && "opacity-50",
      );
    case "required":
      return cx("text-destructive text-(length:--text-label)", o.disabled && "opacity-50");
    case "description":
      return cx(
        "text-muted-foreground text-(length:--text-detail) leading-(--text-detail--line-height) text-pretty",
        o.disabled && "opacity-50",
      );
    case "error":
      return cx(
        "text-destructive text-(length:--text-detail) leading-(--text-detail--line-height) text-pretty",
        o.disabled && "opacity-50",
      );
    case "set":
      return "gap-(--space-container-gap)";
    case "legend":
      return "text-(length:--text-title) leading-(--text-title--line-height) text-foreground";
  }
}
