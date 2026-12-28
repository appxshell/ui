// Button's look: classes for Button and IconButton across 4 variants, expanded and busy states.

import type { ResolvedControls } from "../../theme";
import { activeLabelClass, cornerClass, cx, focusClasses, STATE_BUSY, STATE_DISABLED } from "../core";

export type ButtonPart = "container" | "face" | "label" | "icon" | "spinnerOverlay";
export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";
export type ButtonLookOptions = {
  variant: ButtonVariant;
  expanded?: boolean;
  iconOnly?: boolean;
  hasIcon?: boolean;
  disabled?: boolean;
  busy?: boolean;
  /** True when a material is actively rendering the button's background. */
  translucent?: boolean;
  /** True when that material is filled with the variant's color, so the text is that of the solid button. */
  filled?: boolean;
  /** True when the WGSL shader draws the background: its view holds the content, so the padding moves to `face`. */
  shader?: boolean;
};

function horizontalPadding(o: ButtonLookOptions): string {
  if (o.iconOnly) return "";
  if (o.variant === "ghost") return "px-(--space-control-x)";
  if (o.hasIcon) return "pl-(--space-button-icon-x) pr-(--space-button-x)";
  return "px-(--space-button-x)";
}

function contentLayout(o: ButtonLookOptions): string {
  return cx(
    "flex-row items-center justify-center gap-(--space-control-gap)",
    horizontalPadding(o),
    !o.iconOnly && "py-px",
  );
}

function fill(o: ButtonLookOptions): string {
  if (o.translucent) return "bg-transparent overflow-hidden";
  switch (o.variant) {
    case "primary":
      return "bg-primary hover:bg-primary/90 active:bg-primary/80";
    case "secondary":
      return o.expanded ? "bg-accent" : "bg-secondary hover:bg-accent active:bg-accent";
    case "ghost":
      return o.expanded ? "bg-accent" : "hover:bg-accent active:bg-accent";
    case "destructive":
      return "bg-destructive hover:bg-destructive/90 active:bg-destructive/80";
  }
}

const TEXT_COLOR: Record<ButtonVariant, string> = {
  primary: "text-primary-foreground",
  secondary: "text-secondary-foreground",
  ghost: "text-primary-ink",
  destructive: "text-destructive-foreground",
};

function textColor(o: ButtonLookOptions): string {
  return o.translucent && !o.filled ? "text-foreground" : TEXT_COLOR[o.variant];
}

export function buttonLook(part: ButtonPart, o: ButtonLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx(
        "group relative",
        o.shader ? "flex-row" : contentLayout(o),
        o.iconOnly ? "h-(--control-md)" : "min-h-(--control-md)",
        "rounded-(--button-radius)",
        cornerClass(c),
        fill(o),
        focusClasses(c, "self"),
        !o.busy && "motion-safe:active:scale-(--press-scale)",
        o.busy && !o.disabled ? STATE_BUSY : STATE_DISABLED,
      );
    case "face":
      return cx("grow self-stretch", contentLayout(o));
    case "label":
      return cx(
        "text-(length:--text-label) leading-(--text-label--line-height) select-none",
        textColor(o),
        activeLabelClass(c),
      );
    case "icon":
      return cx("size-(--icon-md) items-center justify-center", textColor(o), activeLabelClass(c));
    case "spinnerOverlay":
      return "absolute inset-0 items-center justify-center";
  }
}
