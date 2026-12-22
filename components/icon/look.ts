// Icon's look: layout and directional utility classes for the glyph canvas.

import type { ResolvedControls } from "../../theme";
import { cx } from "../core";

export type IconPart = "glyph";
export type IconLookOptions = { directional?: boolean };

export function iconLook(part: IconPart, o: IconLookOptions, _c: ResolvedControls): string {
  switch (part) {
    case "glyph":
      return cx(o.directional && "rtl:-scale-x-100");
  }
}
