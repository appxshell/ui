// Kbd's look: a row of flat key caps.

import type { ResolvedControls } from "../../theme";
import { cornerClass, cx, TYPE } from "../core";

export type KbdPart = "container" | "key" | "label";

export function kbdLook(part: KbdPart, _o: Record<string, never>, c: ResolvedControls): string {
  switch (part) {
    case "container":
      // Keys are written from left to right in every language.
      return "shrink-0 flex-row items-center gap-(--space-row-gap) rtl:flex-row-reverse rtl:justify-end";
    case "key":
      return cx("items-center justify-center px-(--space-part-gap)", cornerClass(c));
    case "label":
      return cx("text-center select-none", TYPE.caption);
  }
}
