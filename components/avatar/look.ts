// Avatar's look: a round picture, the initials in its place, and the overlap of a group.

import type { ResolvedControls } from "../../theme";
import { cx, TYPE } from "../core";

export type AvatarPart = "container" | "image" | "fallback" | "group" | "member" | "overflow" | "count";

const INITIALS = "items-center justify-center rounded-full bg-secondary";

/** The type step that fits two letters in an avatar of this size. */
function initialsType(size: number): string {
  if (size < 40) return TYPE.caption;
  if (size < 56) return TYPE.label;
  return size < 80 ? TYPE.title : TYPE.display;
}

export function avatarLook(part: AvatarPart, o: { size: number }, _c: ResolvedControls): string {
  switch (part) {
    case "container":
      return "bg-background shrink-0 rounded-full";
    case "image":
      return "size-full rounded-full object-cover";
    case "fallback":
      return cx("text-secondary-foreground size-full font-medium select-none", INITIALS, initialsType(o.size));
    case "group":
      return "flex-row items-center";
    // The page's color around each one keeps faces apart where they overlap, and under it hides the one before.
    case "member":
      return "border-background border-(length:--stroke-control)";
    case "overflow":
      return "border-background bg-background shrink-0 rounded-full border-(length:--stroke-control)";
    case "count":
      return cx("text-secondary-foreground tabular-nums select-none", initialsType(o.size));
  }
}
