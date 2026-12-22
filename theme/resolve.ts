// Runtime resolution, steps 3 to 5 of docs/design/tokens-and-themes.md, "Runtime resolution": merge the
// base theme, the inherited built-in theme, this file, the app's accent, the active modes and the system
// values into one flat set of cssVars; then guarantee legibility. Pure: `ui/core` hands the result to
// NSH's `setTheme`, and the checks call it outside an app.

import { BASE_CSS_VARS, BASE_LAYERS, BASE_MODES, BASE_MOTION } from "./base";
import { contrast, formatOklch, fromOklch, lightnessToContrast, over, parseColor, type Rgba, toOklch } from "./color";
import {
  CONTRAST_MIN,
  type CssVars,
  type CssVarSection,
  type Layer,
  LAYERS,
  type LayerSettings,
  type Motion,
  TERMINAL_COLORS,
  type ThemeFile,
} from "./format";

export type Appearance = "light" | "dark";

/** An app's accent color: under Shell UI, the shell's product color, light and dark. */
export type Accent = { light: string; dark: string };

export type ResolveOptions = {
  /** The built-in themes a file may extend, by id. */
  builtins?: readonly ThemeFile[];
  /** The system's Increase Contrast setting: turns on the `contrast-high` mode. */
  contrastHigh?: boolean;
  /** Touch is the primary input: turns on the `input-touch` mode. */
  touch?: boolean;
  /** The app's accent, written as `primary` over the theme's own. */
  accent?: Accent;
  /** The system accent color, written as `system-accent` (NSH's `accentColor()`). */
  systemAccent?: string | null;
};

export type ResolvedTheme = {
  id: string;
  style: string;
  /** Flat NSH cssVars, ready for `setTheme`: expressions kept, so host overrides cascade. */
  cssVars: Required<Pick<CssVars, "theme" | "light" | "dark">>;
  /** What a region that turns on compact density lays over its subtree. */
  compact: CssVarSection;
  layers: { [L in Layer]: Required<Pick<LayerSettings, "material">> & LayerSettings };
  motion: Required<Motion>;
  /** What resolution changed to keep text legible, for the theme's notes and the checks. */
  adjustments: string[];
};

const merge = (...sections: (CssVarSection | undefined)[]): CssVarSection => {
  const out: CssVarSection = {};
  for (const section of sections) {
    if (!section) continue;
    for (const [key, value] of Object.entries(section)) {
      if (value === undefined) continue;
      if (key === "syntax" && typeof value === "object") {
        out.syntax = { ...out.syntax, ...(value as CssVarSection["syntax"]) };
      } else {
        out[key] = value;
      }
    }
  }
  return out;
};

/** The built-in theme a file extends, or undefined. Throws when the id names no built-in theme. */
export function parentOf(file: ThemeFile, builtins: readonly ThemeFile[] = []): ThemeFile | undefined {
  if (!file.ui.extends) return undefined;
  const parent = builtins.find((t) => t.ui.id === file.ui.extends);
  if (!parent) throw new Error(`${file.ui.id}: extends ${file.ui.extends}, which is not a built-in theme`);
  if (parent.ui.extends) {
    // One level only: the parent's own parent is folded in, as built-in themes may build on Ink.
    const grand = parentOf(parent, builtins);
    return grand ? flatten(grand, parent) : parent;
  }
  return parent;
}

/** `child` laid over `parent`, section by section and mode by mode. */
function flatten(parent: ThemeFile, child: ThemeFile): ThemeFile {
  const pm = parent.ui.modes ?? {};
  const cm = child.ui.modes ?? {};
  return {
    ui: {
      ...parent.ui,
      ...child.ui,
      extends: undefined,
      layers: Object.fromEntries(LAYERS.map((l) => [l, { ...parent.ui.layers?.[l], ...child.ui.layers?.[l] }])),
      motion: { ...parent.ui.motion, ...child.ui.motion },
      modes: {
        "contrast-high": {
          light: merge(pm["contrast-high"]?.light, cm["contrast-high"]?.light),
          dark: merge(pm["contrast-high"]?.dark, cm["contrast-high"]?.dark),
        },
        "input-touch": { theme: merge(pm["input-touch"]?.theme, cm["input-touch"]?.theme) },
        "density-compact": { theme: merge(pm["density-compact"]?.theme, cm["density-compact"]?.theme) },
      },
    },
    cssVars: {
      theme: merge(parent.cssVars.theme, child.cssVars.theme),
      light: merge(parent.cssVars.light, child.cssVars.light),
      dark: merge(parent.cssVars.dark, child.cssVars.dark),
    },
  };
}

/**
 * Every color of one appearance, evaluated: the appearance's own values first, then the shared
 * section's, following `var()` with cycle detection. Returns the colors it could read.
 */
export function evaluateColors(theme: CssVarSection, section: CssVarSection): Map<string, Rgba> {
  const out = new Map<string, Rgba>();
  const visiting = new Set<string>();
  const raw = (name: string) => section[name] ?? theme[name];
  const lookup = (name: string): Rgba | null => {
    if (out.has(name)) return out.get(name)!;
    if (visiting.has(name)) return null;
    const value = raw(name);
    if (typeof value !== "string") return null;
    visiting.add(name);
    const color = parseColor(value, lookup);
    visiting.delete(name);
    if (color) out.set(name, color);
    return color;
  };
  for (const name of new Set([...Object.keys(theme), ...Object.keys(section)])) lookup(name);
  return out;
}

const BLACK: Rgba = { r: 0, g: 0, b: 0, a: 1 };
const WHITE: Rgba = { r: 1, g: 1, b: 1, a: 1 };

/** Fills the terminal colors a theme left out, from its semantic colors (Extended color groups). */
function deriveTerminal(theme: CssVarSection, section: CssVarSection, appearance: Appearance): CssVarSection {
  const colors = evaluateColors(theme, section);
  const pick = (name: string) => colors.get(name);
  const base: Record<string, Rgba | undefined> = {
    black: pick("foreground"),
    red: pick("destructive"),
    green: pick("success"),
    yellow: pick("warning"),
    blue: pick("info"),
    white: pick("background"),
  };
  const accent = pick("primary-ink");
  const info = pick("info");
  base.magenta = accent && fromOklch({ ...toOklch(accent), h: (toOklch(accent).h + 300) % 360 });
  base.cyan = info && fromOklch({ ...toOklch(info), h: (toOklch(info).h + 330) % 360 });
  if (appearance === "dark") [base.black, base.white] = [base.white, base.black];
  const out: CssVarSection = {};
  for (const name of TERMINAL_COLORS) {
    const color = base[name];
    if (!color) continue;
    if (section[`terminal-${name}`] === undefined) out[`terminal-${name}`] = formatOklch(toOklch(color));
    if (section[`terminal-bright-${name}`] === undefined) {
      const lch = toOklch(color);
      const l = Math.min(1, Math.max(0, lch.l + (appearance === "dark" ? 0.12 : -0.08)));
      out[`terminal-bright-${name}`] = formatOklch({ ...lch, l });
    }
  }
  return out;
}

/** Step 5: keep text legible whatever accent the system or the app gave. */
function guaranteeLegibility(
  theme: CssVarSection,
  section: CssVarSection,
  appearance: Appearance,
  adjustments: string[],
  glass: boolean,
): CssVarSection {
  const colors = evaluateColors(theme, section);
  const out: CssVarSection = {};
  const primary = colors.get("primary");
  const onPrimary = colors.get("primary-foreground");
  // The label of a filled control needs 3:1, as large text (decision 0007).
  if (primary && onPrimary && contrast(onPrimary, primary) < CONTRAST_MIN.large) {
    const black = contrast(BLACK, primary);
    const white = contrast(WHITE, primary);
    out["primary-foreground"] = black > white ? "oklch(0 0 0)" : "oklch(1 0 0)";
    adjustments.push(
      `${appearance}: primary-foreground ${contrast(onPrimary, primary).toFixed(2)}:1 on primary, ` +
        `switched to ${black > white ? "black" : "white"}`,
    );
  }
  const background = colors.get("background");
  const ink = colors.get("primary-ink");
  if (background && ink && contrast(ink, background) < CONTRAST_MIN.large) {
    const moved = lightnessToContrast(ink, background, CONTRAST_MIN.large);
    out["primary-ink"] = formatOklch(toOklch(moved));
    adjustments.push(`${appearance}: primary-ink moved along lightness to reach 3:1 on background`);
  }
  // Text on glass reads whatever is behind it: checked over the background and over the foreground, the
  // two ends of what a window shows, and the tint made just thick enough when it falls short (decision 0008).
  const tint = colors.get("glass-tint");
  const fg = colors.get("foreground");
  if (glass && background && tint && fg) {
    const reads = (a: number) =>
      [background, fg].every((behind) => contrast(fg, over({ ...tint, a }, behind)) >= CONTRAST_MIN.body);
    if (!reads(tint.a)) {
      let a = tint.a;
      while (a < 1 && !reads(a)) a = Math.min(1, Math.round((a + 0.01) * 100) / 100);
      out["glass-tint"] = formatOklch(toOklch({ ...tint, a }));
      adjustments.push(`${appearance}: glass-tint thickened from ${tint.a.toFixed(2)} to ${a.toFixed(2)} for text`);
    }
  }
  return out;
}

/** Resolves a theme file into the flat cssVars and `ui` values the runtime uses. */
export function resolveTheme(file: ThemeFile, options: ResolveOptions = {}): ResolvedTheme {
  const parent = parentOf(file, options.builtins);
  const own = parent ? flatten(parent, file) : file;
  const modes = own.ui.modes ?? {};
  const adjustments: string[] = [];

  let theme = merge(BASE_CSS_VARS.theme, own.cssVars.theme);
  let light = merge(BASE_CSS_VARS.light, own.cssVars.light);
  let dark = merge(BASE_CSS_VARS.dark, own.cssVars.dark);

  if (options.accent) {
    light = merge(light, { primary: options.accent.light });
    dark = merge(dark, { primary: options.accent.dark });
  }
  if (options.touch) theme = merge(theme, BASE_MODES["input-touch"]?.theme, modes["input-touch"]?.theme);
  if (options.contrastHigh) {
    light = merge(light, modes["contrast-high"]?.light);
    dark = merge(dark, modes["contrast-high"]?.dark);
  }
  if (options.systemAccent) {
    light = merge(light, { "system-accent": options.systemAccent });
    dark = merge(dark, { "system-accent": options.systemAccent });
  }

  light = merge(light, deriveTerminal(theme, light, "light"));
  dark = merge(dark, deriveTerminal(theme, dark, "dark"));
  const layers = Object.fromEntries(
    LAYERS.map((l) => [l, { material: "none", ...BASE_LAYERS[l], ...own.ui.layers?.[l] }]),
  ) as ResolvedTheme["layers"];
  for (const l of ["base", "content", "chrome"] as const) delete layers[l].shadow;
  // High contrast draws every glass layer solid: NSH reports no Reduce Transparency, so this is the switch.
  if (options.contrastHigh) for (const l of LAYERS) if (layers[l].material === "glass") layers[l].material = "none";
  const glass = LAYERS.some((l) => layers[l].material === "glass");
  light = merge(light, guaranteeLegibility(theme, light, "light", adjustments, glass));
  dark = merge(dark, guaranteeLegibility(theme, dark, "dark", adjustments, glass));

  return {
    id: file.ui.id,
    style: own.ui.style ?? "ink",
    cssVars: { theme, light, dark },
    compact: merge(BASE_MODES["density-compact"]?.theme, modes["density-compact"]?.theme),
    layers,
    motion: { ...BASE_MOTION, ...own.ui.motion },
    adjustments,
  };
}
