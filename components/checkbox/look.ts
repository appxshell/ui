// Checkbox's look: group layout, standard square box or choice card, check/mixed mark, label and description.

import type { ResolvedControls } from "../../theme";
import { choiceCardClass, choiceItemsClass, choiceRowClass, cx, ROW_TEXT } from "../core";

export type CheckboxPart = "group" | "groupItems" | "container" | "box" | "content" | "label" | "description";
export type CheckboxVariant = "default" | "card";
export type CheckboxOrientation = "vertical" | "horizontal";
export type CheckboxLookOptions = {
  variant: CheckboxVariant;
  orientation?: CheckboxOrientation;
  lit: boolean;
  invalid?: boolean;
};

export function checkboxLook(part: CheckboxPart, o: CheckboxLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "group":
      return "flex-col gap-(--space-control-gap)";
    case "groupItems":
      return choiceItemsClass(o.orientation);
    case "container":
      return o.variant === "card"
        ? choiceCardClass(c, { chosen: o.lit, invalid: o.invalid })
        : choiceRowClass(c, o.invalid);
    case "box":
      return cx(
        "items-center justify-center border-(length:--stroke-control)",
        o.invalid
          ? "border-destructive"
          : c.choice.borderlessUnchecked
            ? "bg-muted border-transparent"
            : "border-input",
        o.invalid
          ? "checked:bg-destructive checked:border-destructive indeterminate:bg-destructive indeterminate:border-destructive"
          : "checked:bg-primary checked:border-primary indeterminate:bg-primary indeterminate:border-primary",
        "motion-safe:group-active:scale-(--press-scale)",
      );
    case "content":
      return "flex-1 gap-(--space-row-gap)";
    case "label":
      return ROW_TEXT.label;
    case "description":
      return ROW_TEXT.description;
  }
}
