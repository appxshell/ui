// Radio's look: radio group container, standard ring or choice card row, inner dot, and labels.

import type { ResolvedControls } from "../../theme";
import { choiceCardClass, choiceItemsClass, choiceRowClass, cx, ROW_TEXT } from "../core";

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
  const { radioFilledChecked: filledChecked, borderlessUnchecked } = c.choice;
  switch (part) {
    case "group":
      return choiceItemsClass(o.orientation);
    case "item":
      return o.variant === "card"
        ? choiceCardClass(c, { chosen: o.checked, invalid: o.invalid })
        : choiceRowClass(c, o.invalid);
    case "ring":
      return cx(
        "items-center justify-center rounded-full border-(length:--stroke-control)",
        o.checked && filledChecked
          ? o.invalid
            ? "bg-destructive border-destructive"
            : "bg-primary border-primary"
          : borderlessUnchecked
            ? cx("bg-muted", o.invalid ? "border-destructive" : "border-transparent")
            : o.invalid
              ? "border-destructive"
              : o.checked
                ? "border-primary"
                : "border-input",
        "motion-safe:group-active:scale-(--press-scale)",
      );
    case "dot":
      return cx("rounded-full", filledChecked ? "bg-primary-foreground" : o.invalid ? "bg-destructive" : "bg-primary");
    case "content":
      return "flex-1 gap-(--space-row-gap)";
    case "label":
      return ROW_TEXT.label;
    case "description":
      return ROW_TEXT.description;
  }
}
