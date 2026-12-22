// Separator's look: hairline rule in the theme's `line` color.

import type { ResolvedControls } from "../../theme";

export type SeparatorPart = "line";
export type SeparatorOrientation = "horizontal" | "vertical";
export type SeparatorLookOptions = { orientation: SeparatorOrientation };

export function separatorLook(part: SeparatorPart, o: SeparatorLookOptions, _c: ResolvedControls): string {
  switch (part) {
    case "line":
      return o.orientation === "vertical"
        ? "w-(--stroke-hairline) self-stretch bg-line"
        : "h-(--stroke-hairline) w-full bg-line";
  }
}
