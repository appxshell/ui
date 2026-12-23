// Radio's look: radio group container, standard ring or choice card row, inner dot, and labels.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, focusClasses, STATE_DISABLED } from "../core";

export type RadioPart = "group" | "item" | "ring" | "dot" | "content" | "label" | "description";
export type RadioVariant = "default" | "card";
export type RadioOrientation = "vertical" | "horizontal";
export type RadioLookOptions = {
  variant: RadioVariant;
  orientation: RadioOrientation;
  invalid: boolean;
  checked: boolean;
};

export function radioLook(part: RadioPart, o: RadioLookOptions, c: ResolvedControls): string {
  const choice = c.choice;
  const filledChecked = Boolean(choice?.radioFilledChecked);
  const borderlessUnchecked = Boolean(choice?.borderlessUnchecked);
  switch (part) {
    case "group":
      return cx(
        o.orientation === "horizontal" ? "flex-row flex-wrap items-center" : "flex-col",
        "gap-(--space-control-gap)",
      );
    case "item":
      if (o.variant === "card") {
        return cx(
          "group flex-row items-start gap-(--space-control-gap) p-(--space-container)",
          "rounded-(--radius-container) border-(length:--stroke-control)",
          cornerClass(c),
          o.invalid
            ? "border-destructive bg-card"
            : o.checked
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
    case "ring":
      return cx(
        "items-center justify-center rounded-full border-(length:--stroke-control)",
        o.checked && filledChecked
          ? o.invalid
            ? "bg-destructive border-destructive"
            : "bg-primary border-primary"
          : borderlessUnchecked
            ? cx("bg-muted", o.invalid ? "border-destructive" : "border-transparent")
            : cx("bg-background", o.invalid ? "border-destructive" : o.checked ? "border-primary" : "border-input"),
        "motion-safe:group-active:scale-(--press-scale)",
      );
    case "dot":
      return cx("rounded-full", filledChecked ? "bg-primary-foreground" : o.invalid ? "bg-destructive" : "bg-primary");
    case "content":
      return "flex-1 gap-0.5";
    case "label":
      return "select-none text-(length:--text-body) leading-(--text-body--line-height) text-foreground";
    case "description":
      return "select-none text-(length:--text-detail) leading-(--text-detail--line-height) text-muted-foreground";
  }
}
