// Link's look: accent and muted link styles with growing hover underline and external nudge.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, focusClasses, STATE_DISABLED, TYPE } from "../core";

export type LinkPart = "container" | "label" | "underline" | "hoverline" | "icon";
export type LinkVariant = "default" | "muted";
export type LinkLookOptions = { variant: LinkVariant };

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
        "group flex-row items-center gap-(--space-part-gap) self-start rounded-(--radius)",
        cornerClass(c),
        "active:opacity-70",
        focusClasses(c),
        STATE_DISABLED,
      );
    case "label":
      return cx("select-none", TYPE.body, TONE[o.variant]);
    case "underline":
      return cx("absolute right-0 bottom-0 left-0 h-(--stroke-hairline) opacity-35", LINE_BG[o.variant]);
    case "hoverline":
      return cx(
        "absolute right-0 bottom-0 left-0 h-(--stroke-control) origin-left rounded-full rtl:origin-right",
        LINE_BG[o.variant],
        "motion-safe:scale-x-0 motion-safe:group-hover:scale-x-100",
      );
    case "icon":
      return "motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-safe:rtl:group-hover:-translate-x-0.5";
  }
}
