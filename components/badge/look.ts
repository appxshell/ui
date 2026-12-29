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
  neutral: "bg-secondary",
  accent: "bg-primary-subtle",
  info: "bg-info-subtle",
  success: "bg-success-subtle",
  warning: "bg-warning-subtle",
  destructive: "bg-destructive-subtle",
};

const SOLID_BG: Record<BadgeTone, string> = {
  neutral: "bg-muted-foreground",
  accent: "bg-primary",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
};

const TINTED_TEXT: Record<BadgeTone, string> = {
  neutral: "text-secondary-foreground",
  accent: "text-primary-ink",
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive-ink",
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
        o.glass && "overflow-hidden bg-transparent",
        pill ? "rounded-full" : cx("rounded-(--radius)", cornerClass(c)),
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
