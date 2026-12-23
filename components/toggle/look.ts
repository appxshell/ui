// Toggle & ToggleGroup's look: `outline` (bordered) and `ghost` (bare toolbar button).

import type { ResolvedControls } from "../../theme";
import { activeLabelClass, cornerClass, cx, focusClasses, STATE_DISABLED } from "../core";

export type TogglePart = "group" | "container" | "label" | "icon";
export type ToggleVariant = "outline" | "ghost";
export type ToggleLookOptions = {
  variant: ToggleVariant;
  iconOnly?: boolean;
  hasIcon?: boolean;
};

function horizontalPadding(o: ToggleLookOptions): string {
  if (o.iconOnly) return "";
  if (o.variant === "ghost") return "px-(--space-control-x)";
  if (o.hasIcon) return "pl-(--space-button-icon-x) pr-(--space-button-x)";
  return "px-(--space-button-x)";
}

export function toggleLook(part: TogglePart, o: ToggleLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "group":
      return cx(
        "flex-row items-center gap-0.5 self-start p-0.5",
        "bg-muted border-border rounded-(--radius-control) border-(length:--stroke-hairline)",
        cornerClass(c),
        STATE_DISABLED,
      );
    case "container":
      return cx(
        "group flex-row items-center justify-center gap-(--space-control-gap)",
        horizontalPadding(o),
        o.iconOnly ? "h-(--control-md)" : "min-h-(--control-md) py-1",
        "rounded-(--button-radius)",
        cornerClass(c),
        o.variant === "ghost"
          ? "hover:bg-accent aria-pressed:bg-selection border-(length:--stroke-hairline) border-transparent bg-transparent aria-pressed:border-transparent"
          : "bg-secondary hover:bg-accent border-border aria-pressed:bg-selection aria-pressed:border-primary-ink/40 border-(length:--stroke-hairline)",
        focusClasses(c, "self"),
        "motion-safe:active:scale-(--press-scale)",
        STATE_DISABLED,
      );
    case "label":
      return cx(
        "text-secondary-foreground text-(length:--text-label) leading-(--text-label--line-height) select-none",
        "group-aria-pressed:text-primary-ink",
        activeLabelClass(c),
      );
    case "icon":
      return cx(
        "text-secondary-foreground size-(--icon-md) items-center justify-center",
        "group-aria-pressed:text-primary-ink",
        activeLabelClass(c),
      );
  }
}
