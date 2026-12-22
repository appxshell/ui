// The theme and style a window shows, applied once and followed live: Runtime resolution, steps 1 to 7
// of docs/design/tokens-and-themes.md. The resolved cssVars go to NSH's `setTheme`; what cssVars cannot
// hold (layers, motion) stays here for the core helpers to hand to looks.

import { accentColor, platform, setTheme, signal, untracked } from "nsh";

import { type StyleName, STYLES, type Switches } from "../../styles";
import { type Accent, BUILT_INS, defaultTheme, type ResolvedTheme, resolveTheme, type ThemeFile } from "../../theme";

export type ApplyOptions = {
  /** The app's accent: under Shell UI, the shell's product color. */
  accent?: Accent;
  /** A style other than the one the theme suggests. */
  style?: StyleName;
  /** Increase Contrast. NSH exposes no such setting yet, so apps pass it when they know it. */
  contrastHigh?: boolean;
};

/** The resolved cssVars in the shape `setTheme` types: every section without empty entries. */
function toNsh(resolved: ResolvedTheme): Parameters<typeof setTheme>[0] {
  const clean = (section: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(section).filter(([, v]) => v !== undefined));
  const { theme, light, dark } = resolved.cssVars;
  return { cssVars: { theme: clean(theme), light: clean(light), dark: clean(dark) } } as Parameters<typeof setTheme>[0];
}

const touchIdiom = platform.idiom === "phone" || platform.idiom === "pad";

const current = signal<ResolvedTheme | null>(null);
const switches = signal<Switches>(STYLES.ink);

/** The resolved theme the window shows, or null before `applyTheme`. */
export const currentTheme = () => current();

/** The current style's switches. Looks receive these; they never see a style's name. */
export const currentSwitches = () => switches();

/**
 * Applies a theme (the platform's default when none is given) and its style to the app. Call it again
 * to switch; components follow without remounting.
 */
export function applyTheme(file: ThemeFile = defaultTheme(platform.os), options: ApplyOptions = {}): ResolvedTheme {
  // Untracked: a component that applies a theme in its body must not re-run when what it read moves.
  return untracked(() => {
    const resolved = resolveTheme(file, {
      builtins: BUILT_INS,
      accent: options.accent,
      contrastHigh: options.contrastHigh,
      touch: touchIdiom,
      systemAccent: accentColor(),
    });
    setTheme(toNsh(resolved));
    current.set(resolved);
    const style = options.style ?? (resolved.style as StyleName);
    switches.set(STYLES[style] ?? STYLES.ink);
    return resolved;
  });
}
