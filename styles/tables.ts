// The switch tables of the styles ui ships. Values carry over from the slot values of the matching
// shadcn-nsh themes (docs/design/tokens-and-themes.md, "Style switches"). M0 ships `ink` and `apple`;
// `winui` and `material` come with their themes, and `terminal` with the terminal looks.

import type { Switches } from "./switches";

/** The names of the styles ui ships. Users choose one; nobody writes or imports one. */
export type StyleName = "ink" | "apple";

export const STYLES: { readonly [K in StyleName]: Switches } = {
  ink: {
    "field-trigger": "field",
    "field-edge": "box",
    focus: "ring",
    "control-inset": "none",
    "thumb-stroke": "none",
    "selected-mark": "check",
    "tab-indicator": "line",
  },
  apple: {
    "field-trigger": "button",
    "field-edge": "box",
    focus: "ring",
    "control-inset": "none",
    "thumb-stroke": "stroke",
    "selected-mark": "check",
    "tab-indicator": "pill",
  },
};
