// Button's look: classes for each part from tokens, component overrides and the style switches.

import type { Switches } from "../../styles";
import { cx } from "../core";

export type ButtonPart = "container" | "label" | "icon";
export type ButtonVariant = "primary" | "secondary" | "plain" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonLookOptions = { variant: ButtonVariant; size: ButtonSize };

const HEIGHT: Record<ButtonSize, string> = {
  sm: "h-(--control-sm)",
  md: "h-(--control-md)",
  lg: "h-(--control-lg)",
};

const FILL: Record<ButtonVariant, string> = {
  primary: "bg-primary hover:bg-primary/90 active:bg-primary/80",
  secondary: "bg-secondary hover:bg-accent active:bg-accent",
  plain: "hover:bg-accent active:bg-accent",
  destructive: "bg-destructive hover:bg-destructive/90 active:bg-destructive/80",
};

const TEXT_COLOR: Record<ButtonVariant, string> = {
  primary: "text-primary-foreground",
  secondary: "text-secondary-foreground",
  plain: "text-primary-ink",
  destructive: "text-primary-foreground",
};

export function buttonLook(part: ButtonPart, o: ButtonLookOptions, s: Switches): string {
  switch (part) {
    case "container":
      return cx(
        "flex-row items-center justify-center gap-(--space-control-gap) px-(--space-control-x)",
        HEIGHT[o.size],
        "rounded-(--button-radius) corner-squircle",
        FILL[o.variant],
        s["control-inset"] === "inset" && o.variant === "secondary" && "inset-shadow-2xs",
        s.focus === "ring"
          ? "focus-visible:ring-(length:--focus-ring-width) focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background"
          : "border-b-(length:--focus-ring-width) border-transparent focus-visible:border-ring",
        "motion-safe:transition motion-safe:active:scale-(--press-scale)",
        "disabled:opacity-50 aria-busy:opacity-70",
      );
    case "label":
      return cx(
        "text-(length:--text-label) leading-(--text-label--line-height) font-(number:--font-weight-label)",
        TEXT_COLOR[o.variant],
      );
    case "icon":
      return cx("size-(--icon-md) items-center justify-center", TEXT_COLOR[o.variant]);
  }
}
