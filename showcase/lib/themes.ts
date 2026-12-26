// The themes the showcase compares, and the accents it recolors them with.

import type { Accent, ThemeFile } from "xshell-ui/theme";
import apple from "xshell-ui/themes/apple";
import material from "xshell-ui/themes/material";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

/** Shell UI, then the platform themes for reference. */
export const THEMES = { shellui: shellUi, apple, winui, material } as const satisfies Record<string, ThemeFile>;
export type ThemeKey = keyof typeof THEMES;

export type ProductKey = "dsh" | "link" | "ops";
/** A product's accent, or the theme's own. */
export type AccentKey = ProductKey | "theme";

/** The product accents of the brand; the pages must need no other change when one replaces another. */
export const ACCENTS: Record<ProductKey, Accent> = {
  dsh: { light: "oklch(0.5915 0.2202 269.602)", dark: "oklch(0.6938 0.1604 272.175)" },
  link: { light: "oklch(0.55 0.145 178)", dark: "oklch(0.72 0.13 178)" },
  ops: { light: "oklch(0.58 0.185 45)", dark: "oklch(0.74 0.155 52)" },
};

/**
 * The light accent as a literal color, for the pictures. A platform theme names the system's accent first and falls
 * back on a literal, which is the one a picture can use.
 */
export function accentColor(accent: AccentKey, theme: ThemeKey): string {
  if (accent !== "theme") return ACCENTS[accent].light;
  const primary = THEMES[theme].cssVars.light?.primary;
  const literal = typeof primary === "string" ? /oklch\([\d. ]+\)/.exec(primary)?.[0] : undefined;
  if (!literal) throw new Error(`The ${theme} theme has no literal primary color`);
  return literal;
}
