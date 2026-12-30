// Button's look: classes for Button and IconButton across 4 variants, expanded and busy states.

import type { ResolvedControls } from "../../theme";
import { activeLabelClass, buttonContentClasses, buttonShellClass, cx, POINTER_FILL, TYPE } from "../core";

export type ButtonPart = "container" | "label" | "icon" | "spinnerOverlay";
export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";
export type ButtonLookOptions = {
  variant: ButtonVariant;
  expanded?: boolean;
  iconOnly?: boolean;
  hasIcon?: boolean;
  disabled?: boolean;
  busy?: boolean;
  /** A ghost label is as dark as any other: on glass, and in a toolbar. */
  neutral?: boolean;
  /** It is glass that grows under a press. */
  swells?: boolean;
};

const BUSY_FILL: Record<ButtonVariant, string> = {
  primary: "bg-primary",
  secondary: "bg-secondary",
  ghost: "",
  destructive: "bg-destructive",
};

/** A busy button keeps the fill it has at rest: it takes no press, so it does not answer the pointer. */
function fill(o: ButtonLookOptions): string {
  if (o.busy) return BUSY_FILL[o.variant];
  switch (o.variant) {
    case "primary":
      return "bg-primary hover:bg-primary/90 active:bg-primary/80";
    case "secondary":
      return o.expanded ? "bg-accent" : cx("bg-secondary", POINTER_FILL);
    case "ghost":
      return o.expanded ? "bg-accent" : POINTER_FILL;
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

const textColor = (o: ButtonLookOptions) => TEXT_COLOR[o.neutral && o.variant === "ghost" ? "secondary" : o.variant];

export function buttonLook(part: ButtonPart, o: ButtonLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx(
        buttonShellClass(c, { scales: !o.busy && !o.swells, busy: o.busy && !o.disabled }),
        buttonContentClasses({ ...o, ghost: o.variant === "ghost" }),
        !o.iconOnly && "py-px",
        o.iconOnly ? "h-(--control-md)" : "min-h-(--control-md)",
        fill(o),
      );
    case "label":
      return cx("select-none", TYPE.label, textColor(o), !o.busy && activeLabelClass(c));
    case "icon":
      return cx("size-(--icon-md) items-center justify-center", textColor(o), !o.busy && activeLabelClass(c));
    case "spinnerOverlay":
      return "absolute inset-0 items-center justify-center";
  }
}
