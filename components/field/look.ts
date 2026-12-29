// Field's look: a name, a control, a description and an error, one under the other or side by side, and FieldSet grouping.

import type { ResolvedControls } from "../../theme";
import { cx, TYPE } from "../core";

export type FieldPart =
  "container" | "content" | "labelRow" | "label" | "required" | "description" | "error" | "set" | "legend";
export type FieldOrientation = "vertical" | "horizontal" | "responsive";
export type FieldLookOptions = {
  /** The part lies in a row with the control, as the parts outside `FieldContent` do. */
  horizontal: boolean;
  /** The texts stand beside the control, where they read like a row of a list. */
  beside: boolean;
  invalid: boolean;
  disabled: boolean;
};

export function fieldLook(part: FieldPart, o: FieldLookOptions, _c: ResolvedControls): string {
  switch (part) {
    case "container":
      return o.horizontal ? "flex-row items-center gap-(--space-control-gap)" : "flex-col gap-(--space-part-gap)";
    case "content":
      return cx("gap-(--space-row-gap)", o.horizontal && "flex-auto");
    case "labelRow":
      return cx("flex-row items-center gap-(--space-part-gap)", o.horizontal && "flex-auto");
    case "label":
      return cx(
        "select-none",
        o.beside ? TYPE.body : TYPE.label,
        o.invalid ? "text-destructive-ink" : "text-foreground",
        o.disabled && "opacity-50",
      );
    case "required":
      return cx("text-destructive-ink text-(length:--text-label)", o.disabled && "opacity-50");
    case "description":
      return cx("text-muted-foreground text-pretty", TYPE.detail, o.disabled && "opacity-50");
    case "error":
      return cx("text-destructive-ink text-pretty", TYPE.detail, o.disabled && "opacity-50");
    case "set":
      return "gap-(--space-container-gap)";
    case "legend":
      return cx("text-foreground", TYPE.title);
  }
}
