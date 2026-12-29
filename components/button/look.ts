// Button's look: classes for Button and IconButton across 4 variants, expanded and busy states.

import type { ResolvedControls } from "../../theme";
import {
  activeLabelClass,
  buttonContentClasses,
  cornerClass,
  cx,
  focusClasses,
  POINTER_FILL,
  STATE_BUSY,
  STATE_DISABLED,
  TYPE,
} from "../core";

export type ButtonPart = "container" | "label" | "icon" | "spinnerOverlay";
export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";
export type ButtonLookOptions = {
  variant: ButtonVariant;
  expanded?: boolean;
  iconOnly?: boolean;
  hasIcon?: boolean;
  disabled?: boolean;
  busy?: boolean;
  /** It is glass, whose label stands on whatever is behind. */
  glass?: boolean;
  /** It is glass that grows under a press. */
  swells?: boolean;
};

function fill(o: ButtonLookOptions): string {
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

/** The accent of a ghost label is made to read on the page, not on glass. */
const textColor = (o: ButtonLookOptions) => TEXT_COLOR[o.glass && o.variant === "ghost" ? "secondary" : o.variant];

export function buttonLook(part: ButtonPart, o: ButtonLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx(
        "group relative",
        buttonContentClasses({ ...o, ghost: o.variant === "ghost" }),
        !o.iconOnly && "py-px",
        o.iconOnly ? "h-(--control-md)" : "min-h-(--control-md)",
        "rounded-(--button-radius)",
        cornerClass(c),
        fill(o),
        focusClasses(c),
        !o.busy && !o.swells && "motion-safe:active:scale-(--press-scale)",
        o.busy && !o.disabled ? STATE_BUSY : STATE_DISABLED,
      );
    case "label":
      return cx("select-none", TYPE.label, textColor(o), activeLabelClass(c));
    case "icon":
      return cx("size-(--icon-md) items-center justify-center", textColor(o), activeLabelClass(c));
    case "spinnerOverlay":
      return "absolute inset-0 items-center justify-center";
  }
}
