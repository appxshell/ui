// Badge's look: soft and solid semantic pills for statuses, counts and categories.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx } from "../core";

export type BadgePart = "container" | "face" | "label";
export type BadgeTone = "neutral" | "accent" | "info" | "success" | "warning" | "destructive";
export type BadgeVariant = "soft" | "solid";
export type BadgeLookOptions = {
  tone: BadgeTone;
  variant: BadgeVariant;
  /** A material draws the surface. */ glass: boolean;
};

const SOFT_BG: Record<BadgeTone, string> = {
  neutral: "bg-secondary border-transparent",
  accent: "bg-selection border-transparent",
  info: "bg-info-subtle border-transparent",
  success: "bg-success-subtle border-transparent",
  warning: "bg-warning-subtle border-transparent",
  destructive: "bg-destructive-subtle border-transparent",
};

const SOLID_BG: Record<BadgeTone, string> = {
  neutral: "bg-foreground border-transparent",
  accent: "bg-primary border-transparent",
  info: "bg-info border-transparent",
  success: "bg-success border-transparent",
  warning: "bg-warning border-transparent",
  destructive: "bg-destructive border-transparent",
};

const TINTED_TEXT: Record<BadgeTone, string> = {
  neutral: "text-secondary-foreground",
  accent: "text-primary-ink",
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
};

const SOLID_TEXT: Record<BadgeTone, string> = {
  neutral: "text-background",
  accent: "text-primary-foreground",
  info: "text-info-foreground",
  success: "text-success-foreground",
  warning: "text-warning-foreground",
  destructive: "text-destructive-foreground",
};

export function badgeLook(part: BadgePart, o: BadgeLookOptions, c: ResolvedControls): string {
  const pill = c.badgeShape === "pill";
  switch (part) {
    case "container":
      return cx(
        "flex-row items-center self-start",
        o.glass ? "overflow-hidden bg-transparent" : "border-(length:--stroke-hairline)",
        pill ? "rounded-full" : cx("rounded-(--radius-control)", cornerClass(c)),
        !o.glass && (o.variant === "solid" ? SOLID_BG[o.tone] : SOFT_BG[o.tone]),
      );
    case "face":
      return "grow flex-row items-center self-stretch";
    case "label":
      return cx(
        "text-(length:--text-caption) leading-(--text-caption--line-height) select-none",
        o.variant === "solid" ? SOLID_TEXT[o.tone] : TINTED_TEXT[o.tone],
      );
  }
}
