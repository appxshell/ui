// Checkbox's look: group layout, standard square box or choice card, check/mixed mark, label and description.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, focusClasses, STATE_DISABLED } from "../core";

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
  const borderlessUnchecked = Boolean(c.choice?.borderlessUnchecked);
  switch (part) {
    case "group":
      return "flex-col gap-(--space-control-gap)";
    case "groupItems":
      return cx(
        o.orientation === "horizontal" ? "flex-row flex-wrap items-center" : "flex-col",
        "gap-(--space-control-gap)",
      );
    case "container":
      if (o.variant === "card") {
        return cx(
          "group flex-row items-start gap-(--space-control-gap) p-(--space-container)",
          "rounded-(--radius-container) border-(length:--stroke-control)",
          cornerClass(c),
          o.invalid
            ? "border-destructive bg-card"
            : o.lit
              ? "border-primary bg-selection"
              : "border-border bg-card hover:bg-accent",
          focusClasses(c, "self", o.invalid),
          "motion-safe:active:scale-(--press-scale)",
          STATE_DISABLED,
        );
      }
      return cx(
        "group flex-row items-center gap-(--space-control-gap)",
        focusClasses(c, "self", o.invalid),
        STATE_DISABLED,
      );
    case "box":
      return cx(
        "items-center justify-center border-(length:--stroke-control)",
        o.invalid
          ? "bg-background border-destructive"
          : borderlessUnchecked
            ? "bg-muted border-transparent"
            : "bg-background border-input",
        o.invalid
          ? "checked:bg-destructive checked:border-destructive indeterminate:bg-destructive indeterminate:border-destructive"
          : "checked:bg-primary checked:border-primary indeterminate:bg-primary indeterminate:border-primary",
        "motion-safe:group-active:scale-(--press-scale)",
      );
    case "content":
      return "flex-1 gap-0.5";
    case "label":
      return "select-none text-(length:--text-body) leading-(--text-body--line-height) text-foreground";
    case "description":
      return "select-none text-(length:--text-detail) leading-(--text-detail--line-height) text-muted-foreground";
  }
}
