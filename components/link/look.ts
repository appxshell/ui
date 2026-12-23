// Link's look: accent and muted link styles with growing hover underline and external nudge.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, focusClasses, STATE_DISABLED } from "../core";

export type LinkPart = "container" | "label" | "underline" | "hoverline" | "icon";
export type LinkVariant = "default" | "muted";
export type LinkLookOptions = { variant: LinkVariant; disabled: boolean };

const TONE: Record<LinkVariant, string> = {
  default: "text-primary-ink",
  muted: "text-muted-foreground hover:text-foreground",
};

const LINE_BG: Record<LinkVariant, string> = {
  default: "bg-primary-ink",
  muted: "bg-foreground",
};

export function linkLook(part: LinkPart, o: LinkLookOptions, c: ResolvedControls): string {
  switch (part) {
    case "container":
      return cx(
        "group flex-row items-center gap-1 self-start rounded-(--radius-control)",
        cornerClass(c),
        "active:opacity-85",
        focusClasses(c, "self"),
        STATE_DISABLED,
      );
    case "label":
      return cx(
        "text-(length:--text-body) leading-(--text-body--line-height) select-none",
        o.disabled ? "text-muted-foreground" : TONE[o.variant],
      );
    case "underline":
      return cx("absolute right-0 bottom-0 left-0 h-(--stroke-hairline) opacity-35", LINE_BG[o.variant]);
    case "hoverline":
      return cx(
        "absolute right-0 bottom-0 left-0 h-(--stroke-control) origin-left rounded-full",
        LINE_BG[o.variant],
        "motion-safe:scale-x-0 motion-safe:group-hover:scale-x-100",
      );
    case "icon":
      return "motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5";
  }
}
