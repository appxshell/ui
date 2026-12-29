// Badge's look: soft and solid semantic pills for statuses, counts and categories.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, TYPE } from "../core";

export type BadgePart = "container" | "label";
export type BadgeTone = "neutral" | "accent" | "info" | "success" | "warning" | "destructive";
export type BadgeVariant = "soft" | "solid";
export type BadgeLookOptions = {
  tone: BadgeTone;
  variant: BadgeVariant;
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

const fill = (o: BadgeLookOptions) => (o.variant === "solid" ? SOLID_BG : SOFT_BG)[o.tone];

/** The token a glass badge is tinted with; a plain one has no tint. */
export function badgeTint(o: BadgeLookOptions): string | undefined {
  return o.variant === "soft" && o.tone === "neutral" ? undefined : fill(o).slice("bg-".length);
}

export function badgeLook(part: BadgePart, o: BadgeLookOptions, c: ResolvedControls): string {
  const pill = c.badgeShape === "pill";
  switch (part) {
    case "container":
      return cx(
        "flex-row items-center self-start",
        pill ? "rounded-full" : cx("rounded-(--radius)", cornerClass(c)),
        fill(o),
      );
    case "label":
      return cx("select-none", TYPE.caption, o.variant === "solid" ? SOLID_TEXT[o.tone] : TINTED_TEXT[o.tone]);
  }
}
