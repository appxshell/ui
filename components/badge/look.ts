// Badge's look: soft, outline and solid semantic pills for statuses, counts and categories.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx } from "../core";

export type BadgePart = "container" | "label";
export type BadgeTone = "neutral" | "accent" | "info" | "success" | "warning" | "destructive";
export type BadgeVariant = "soft" | "outline" | "solid";
export type BadgeLookOptions = { tone: BadgeTone; variant: BadgeVariant };

const SOFT_BG: Record<BadgeTone, string> = {
  neutral: "bg-secondary border-border",
  accent: "bg-selection border-primary-ink/25",
  info: "bg-info-subtle border-info/25",
  success: "bg-success-subtle border-success/25",
  warning: "bg-warning-subtle border-warning/25",
  destructive: "bg-destructive-subtle border-destructive/25",
};

const OUTLINE_BG: Record<BadgeTone, string> = {
  neutral: "bg-transparent border-border",
  accent: "bg-transparent border-primary-ink",
  info: "bg-transparent border-info",
  success: "bg-transparent border-success",
  warning: "bg-transparent border-warning",
  destructive: "bg-transparent border-destructive",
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
        o.variant === "outline" ? "border-(length:--stroke-control)" : "border-(length:--stroke-hairline)",
        pill ? "rounded-full" : cx("rounded-(--radius-control)", cornerClass(c)),
        o.variant === "solid" ? SOLID_BG[o.tone] : o.variant === "outline" ? OUTLINE_BG[o.tone] : SOFT_BG[o.tone],
      );
    case "label":
      return cx(
        "text-(length:--text-caption) leading-(--text-caption--line-height) select-none",
        o.variant === "solid" ? SOLID_TEXT[o.tone] : TINTED_TEXT[o.tone],
      );
  }
}
