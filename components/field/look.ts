// Field's look: vertical, horizontal and responsive layouts, invalid/disabled states, and FieldSet grouping.

import type { ResolvedControls } from "../../theme";
import { cx, STATE_DISABLED } from "../core";

export type FieldPart =
  "container" | "header" | "control" | "label" | "required" | "description" | "error" | "set" | "legend";
export type FieldOrientation = "vertical" | "horizontal" | "responsive";
export type FieldLookOptions = {
  horizontal: boolean;
  invalid: boolean;
  disabled: boolean;
};

export function fieldLook(part: FieldPart, o: FieldLookOptions, _c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx(
        o.horizontal ? "flex-row items-start justify-between gap-(--space-container-gap)" : "flex-col gap-1",
        o.disabled && STATE_DISABLED,
      );
    case "header":
      return cx(o.horizontal ? "flex-1 gap-0.5 pt-1" : "flex-row items-center gap-1");
    case "control":
      return cx(o.horizontal ? "flex-1 gap-1" : "gap-1");
    case "label":
      return cx(
        "text-(length:--text-label) leading-(--text-label--line-height)",
        o.invalid ? "text-destructive" : "text-foreground",
      );
    case "required":
      return "text-(length:--text-label) text-destructive";
    case "description":
      return "text-pretty text-(length:--text-detail) leading-(--text-detail--line-height) text-muted-foreground";
    case "error":
      return "text-pretty text-(length:--text-detail) leading-(--text-detail--line-height) text-destructive";
    case "set":
      return "gap-(--space-container-gap)";
    case "legend":
      return "text-(length:--text-title) leading-(--text-title--line-height) text-foreground";
  }
}
