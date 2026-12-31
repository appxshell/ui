// Runtime resolution, steps 3 to 5 of docs/design/tokens-and-themes.md, "Runtime resolution": merge the
// base theme, the inherited built-in theme, this file, the app's accent, the active modes and the system
// values into one flat set of cssVars; then guarantee legibility. Pure: `ui/core` hands the result to
// NSH's `setTheme`, and the checks call it outside an app.

import { BASE_CONTROLS, BASE_CSS_VARS, BASE_LAYERS, BASE_MODES, BASE_MOTION, type ResolvedControls } from "./base";
import {
  contrast,
  flatten,
  formatOklch,
  fromOklch,
  lightnessToContrast,
  parseColor,
  type Rgba,
  splitArgs,
  toOklch,
} from "./color";
import {
  CONTRAST_MIN,
  type ControlsSettings,
  type CssVars,
  type CssVarSection,
  facesByAppearance,
  type Layer,
  LAYERS,
  type LayerSettings,
  type Motion,
  type SyntaxGroup,
  type SyntaxStyle,
  TERMINAL_COLORS,
  type ThemeFile,
  type UiSection,
  VAR_NAME,
} from "./format";

export type Appearance = "light" | "dark";

/** An app's accent color: under Shell UI, the shell's product color, light and dark. */
export type Accent = { light: string; dark: string };

export type ResolveOptions = {
  /** The built-in themes a file may extend, by id. */
  builtins?: readonly ThemeFile[];
  /** The app's high contrast preference: turns on the `contrast-high` mode and makes see-through quiet fills opaque. */
  contrastHigh?: boolean;
  /** Touch is the primary input: turns on the `input-touch` mode. */
  touch?: boolean;
  /** Compact density: turns on the `density-compact` mode. Touch sizing wins over it. */
  compact?: boolean;
  /** The app's accent, written as `primary` over the theme's own, and as deep as the label on it needs. */
  accent?: Accent;
  /** Draws the accent exactly as given, for one that is the user's own choice in the system (decision 0020). */
  exactAccent?: boolean;
  /** The system accent color, written as `system-accent` (NSH's `accentColor()`). */
  systemAccent?: string | null;
};

export type ResolvedTheme = {
  id: string;
  /** Flat NSH cssVars, ready for `setTheme`: expressions kept, so host overrides cascade. */
  cssVars: Required<Pick<CssVars, "theme" | "light" | "dark">>;
  /** What each layer has besides its color. */
  layers: Record<Layer, LayerSettings>;
  motion: Required<Motion>;
  /** Resolved theme-driven control geometry, archetypes, focus, and per-state face recipes. */
  controls: ResolvedControls;
  /** What resolution changed to keep text legible, for the theme's notes and the checks. */
  adjustments: string[];
};

type Tree = Record<string, unknown>;
const isTree = (v: unknown): v is Tree => typeof v === "object" && v !== null && !Array.isArray(v);

function lay(base: Tree, over: Tree): Tree {
  const out = { ...base };
  for (const [key, value] of Object.entries(over)) {
    if (value === undefined) continue;
    const under = out[key];
    out[key] = isTree(under) && isTree(value) ? lay(under, value) : value;
  }
  return out;
}

/** Each part laid over the ones before it, key by key at any depth. A list or a plain value replaces what it lies on. */
const merge = <T extends object>(...parts: (T | undefined)[]): T =>
  parts.reduce<Tree>((out, part) => (part ? lay(out, part as Tree) : out), {}) as T;

/** `file` with its faces per appearance, laid over the theme it extends, whose own are already so (`parentOf`). */
function overParent(parent: ThemeFile | undefined, file: ThemeFile): ThemeFile {
  const { controls } = file.ui;
  if (!controls?.faces) return merge(parent, file);
  const faces = facesByAppearance(controls.faces);
  return merge(parent, { ...file, ui: { ...file.ui, controls: { ...controls, faces } } });
}

/**
 * The built-in theme a file extends with all it inherits and its faces per appearance, or undefined. Throws when the id
 * names no built-in theme.
 */
export function parentOf(file: ThemeFile, builtins: readonly ThemeFile[] = []): ThemeFile | undefined {
  if (!file.ui.extends) return undefined;
  const parent = builtins.find((t) => t.ui.id === file.ui.extends);
  if (!parent) throw new Error(`${file.ui.id}: extends ${file.ui.extends}, which is not a built-in theme`);
  // Built-in themes may build on Ink, so the parent is laid over its own.
  return overParent(parentOf(parent, builtins), parent);
}

/**
 * Every color of one appearance, evaluated: the appearance's own values first, then the shared section's, following
 * `var()` with cycle detection. Returns the colors it could read.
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
    red: pick("destructive-ink"),
    green: pick("success"),
    yellow: pick("warning"),
    blue: pick("info"),
    white: pick("background"),
  };
  const turned = (name: string, by: number) => {
    const color = pick(name);
    if (!color) return undefined;
    const lch = toOklch(color);
    return fromOklch({ ...lch, h: (lch.h + by) % 360 });
  };
  base.magenta = turned("primary-ink", 300);
  base.cyan = turned("info", 330);
  if (appearance === "dark") [base.black, base.white] = [base.white, base.black];
  const out: CssVarSection = {};
  for (const name of TERMINAL_COLORS) {
    const color = base[name];
    if (!color) continue;
    const lch = toOklch(color);
    if (section[`terminal-${name}`] === undefined) out[`terminal-${name}`] = formatOklch(lch);
    if (section[`terminal-bright-${name}`] === undefined) {
      const l = Math.min(1, Math.max(0, lch.l + (appearance === "dark" ? 0.12 : -0.08)));
      out[`terminal-bright-${name}`] = formatOklch({ ...lch, l });
    }
  }
  return out;
}

/** The code colors a theme left out: its secondary text for comments, and for the rest the terminal's palette. */
function deriveSyntax(theme: CssVarSection, section: CssVarSection): CssVarSection {
  const colors = evaluateColors(theme, section);
  const sources: Record<string, string> = {
    keyword: "terminal-magenta",
    string: "terminal-green",
    number: "terminal-yellow",
    title: "terminal-blue",
    attribute: "terminal-yellow",
    type: "terminal-cyan",
  };
  const style = (name: string): SyntaxStyle | undefined => {
    const color = colors.get(name);
    return color && { color: formatOklch(toOklch(color)) };
  };
  const comment = style("muted-foreground");
  const syntax: SyntaxGroup = comment ? { comment: { ...comment, font_style: "italic" } } : {};
  for (const [key, name] of Object.entries(sources)) {
    const from = style(name);
    if (from) syntax[key] = from;
  }
  return { syntax: { ...syntax, ...section.syntax } };
}

/**
 * Material 3 Dynamic Color surface derivation: tints neutral surfaces (5-level Tonal Surface Containers),
 * secondary/accent containers, outlineVariant dividers, outline strokes and inks to match `primary`'s OKLCH hue.
 * Achromatic seeds (`c < 0.015`) stay pure neutral grey. Under `contrastHigh`, ink contrast >= 7:1 and surface borders
 * are restored for crisp separation.
 */
function deriveTonalSurface(
  theme: CssVarSection,
  section: CssVarSection,
  appearance: Appearance,
  contrastHigh: boolean,
): CssVarSection {
  const colors = evaluateColors(theme, section);
  const primary = colors.get("primary");
  if (!primary) return {};
  const seed = toOklch(primary);
  const chromaScale = seed.c < 0.015 ? 0 : 1;
  const h = seed.h;
  const tone = (l: number, c: number) => formatOklch({ l, c: c * chromaScale, h, a: 1 });
  // Fills, which are translucent so that a control shows on a card and on a sheet as it does on the page.
  const veil = (l: number, c: number, a: number) => formatOklch({ l, c: c * chromaScale, h, a });
  const byContrast = (high: string, normal: string) => (contrastHigh ? high : normal);
  const surfaceBorder = byContrast("var(--border)", "transparent");
  const surfaceBorders = {
    "layer-content-border": surfaceBorder,
    "layer-modal-border": surfaceBorder,
    "layer-float-border": surfaceBorder,
  };

  if (appearance === "light") {
    return {
      background: tone(0.984, 0.006),
      chrome: tone(0.954, 0.015),
      card: tone(0.967, 0.013),
      popover: "var(--chrome)",
      "layer-modal-bg": tone(0.9325, 0.016),
      muted: veil(0.45, 0.07, 0.13),
      // Very low-chroma tinted neutral grey for borderless Secondary buttons (harmonizes with dynamic canvas).
      secondary: veil(0.45, 0.055, 0.11),
      accent: tone(0.934, 0.024),
      selection: tone(0.895, 0.052),
      border: byContrast(tone(0.42, 0.017), tone(0.858, 0.016)),
      line: "var(--border)",
      input: byContrast(tone(0.34, 0.016), tone(0.565, 0.016)),
      ring: tone(0.495, 0.036),
      foreground: tone(0.22, 0.01),
      "secondary-foreground": tone(0.22, 0.014),
      "accent-foreground": tone(0.22, 0.012),
      "muted-foreground": byContrast(tone(0.33, 0.016), tone(0.415, 0.016)),
      ...surfaceBorders,
    };
  }

  return {
    background: tone(0.187, 0.01),
    chrome: tone(0.2445, 0.014),
    card: tone(0.2265, 0.012),
    popover: "var(--chrome)",
    "layer-modal-bg": tone(0.286, 0.015),
    muted: veil(0.92, 0.036, 0.195),
    // Very low-chroma tinted dark neutral grey for borderless Secondary buttons.
    secondary: veil(0.92, 0.022, 0.165),
    accent: tone(0.296, 0.024),
    selection: tone(0.375, 0.056),
    border: byContrast(tone(0.74, 0.017), tone(0.355, 0.015)),
    line: byContrast(tone(0.74, 0.017), tone(0.325, 0.015)),
    input: byContrast(tone(0.78, 0.015), tone(0.64, 0.015)),
    ring: tone(0.81, 0.036),
    foreground: tone(0.92, 0.01),
    "secondary-foreground": tone(0.925, 0.014),
    "accent-foreground": tone(0.925, 0.012),
    "muted-foreground": byContrast(tone(0.88, 0.016), tone(0.795, 0.015)),
    ...surfaceBorders,
  };
}

/**
 * Dark-mode 5-layer elevation fallback: when a theme leaves `layer-*-bg` unset in dark mode, each layer above `base`
 * lifts by 0.03 OKLCH lightness so solid layers stay distinct without heavy shadows.
 */
function deriveDarkLayers(theme: CssVarSection, section: CssVarSection, explicit: CssVarSection): CssVarSection {
  const colors = evaluateColors(theme, section);
  const bg = colors.get("background");
  if (!bg) return {};
  const baseLch = toOklch(bg);
  const steps: readonly [string, number][] = [
    ["layer-chrome-bg", 0.02],
    ["layer-content-bg", 0.04],
    ["layer-modal-bg", 0.07],
    ["layer-float-bg", 0.1],
  ];
  const out: CssVarSection = {};
  for (const [token, lift] of steps) {
    if (explicit[token] !== undefined) continue;
    // Respect explicit `card` for content or `chrome` for chrome when set by the theme author.
    if (token === "layer-content-bg" && explicit.card !== undefined) continue;
    if (token === "layer-chrome-bg" && explicit.chrome !== undefined) continue;
    if (token === "layer-float-bg" && explicit.popover !== undefined && explicit.popover !== explicit.card) continue;
    out[token] = formatOklch({ ...baseLch, l: Math.min(1, baseLch.l + lift), a: 1 });
  }
  return out;
}

const RELATIVE = /oklch\(\s*from\s+/i;
/** A color made from a token: relative to it, or `var()` in any function. */
const FROM_TOKEN = new RegExp(`${RELATIVE.source}|var\\(--`, "i");

/**
 * Evaluates CSS Relative Color Syntax `oklch(from {token} ...)` inside a resolved appearance section into concrete
 * `oklch(L C H [/ A])` strings so every NSH target renders them reliably.
 */
function materializeRelativeColors(theme: CssVarSection, section: CssVarSection): CssVarSection {
  const relative = Object.keys(section).filter((name) => {
    const value = section[name];
    return typeof value === "string" && RELATIVE.test(value);
  });
  if (relative.length === 0) return {};
  const colors = evaluateColors(theme, section);
  return Object.fromEntries(
    relative.flatMap((name) => {
      const color = colors.get(name);
      return color ? [[name, formatOklch(toOklch(color))]] : [];
    }),
  );
}

/** Reads what `ui` writes for one appearance: a color made from tokens becomes concrete, other text stays. */
type PaintReader = (value: string) => string;

function paintReader(colors: Map<string, Rgba>, paints: Record<string, string> = {}): PaintReader {
  const one: PaintReader = (part) => {
    const color = FROM_TOKEN.test(part) ? parseColor(part, (name) => colors.get(name) ?? null) : null;
    return color ? formatOklch(toOklch(color)) : part;
  };
  // A shadow holds several colors among its lengths, so each part is read by itself.
  const concrete: PaintReader = (value) => {
    if (!FROM_TOKEN.test(value)) return value;
    const shadows = splitArgs(value, ",").map((shadow) => splitArgs(shadow, " ").map(one).join(" "));
    return shadows.join(", ");
  };
  // A paint is put in as text, so that a shadow can hold it, which is no color itself.
  const named = new Map(Object.entries(paints).map(([name, value]) => [name, concrete(value)]));
  return (value) => concrete(value.replaceAll(VAR_NAME, (whole, name: string) => named.get(name) ?? whole));
}

/** A shadow without its `inset` parts, the light on the edge. */
const dropLight = (shadow = "none") =>
  shadow
    .split(/,(?![^(]*\))/)
    .filter((part) => !part.includes("inset"))
    .join(",")
    .trim();

/** `dropLight` in both appearances. */
const withoutLight = ({ light, dark }: { light?: string; dark?: string }) => ({
  light: dropLight(light),
  dark: dropLight(dark),
});

/** `node` with every text under a `light` or `dark` key read by the reader of that appearance. */
function materialize<T>(node: T, readers: Record<Appearance, PaintReader>, read?: PaintReader): T {
  if (typeof node === "string") return (read ? read(node) : node) as T;
  if (!isTree(node)) return node;
  return Object.fromEntries(
    Object.entries(node).map(([key, value]) => [
      key,
      materialize(value, readers, key === "light" || key === "dark" ? readers[key] : read),
    ]),
  ) as T;
}

/** Contrast of the label on an app's accent: 4.5:1, and room for what tinted glass lets through. */
const ACCENT_LABEL_CONTRAST = 5;

/** Step 5: keep text legible whatever accent the system or the app gave. */
function guaranteeLegibility(
  theme: CssVarSection,
  section: CssVarSection,
  appearance: Appearance,
  adjustments: string[],
  deepenPrimary: boolean,
): CssVarSection {
  const colors = evaluateColors(theme, section);
  const out: CssVarSection = {};
  const filledPairs: readonly [string, string][] = [
    ["primary", "primary-foreground"],
    ["destructive", "destructive-foreground"],
    ["info", "info-foreground"],
    ["success", "success-foreground"],
    ["warning", "warning-foreground"],
  ];
  // The label of a filled control needs 3:1, as large text (decision 0007).
  for (const [bgName, fgName] of filledPairs) {
    const fill = colors.get(bgName);
    const label = colors.get(fgName);
    if (fill && label && contrast(label, fill) < CONTRAST_MIN.large) {
      const black = contrast(BLACK, fill);
      const white = contrast(WHITE, fill);
      out[fgName] = black > white ? "oklch(0 0 0)" : "oklch(1 0 0)";
      adjustments.push(
        `${appearance}: ${fgName} ${contrast(label, fill).toFixed(2)}:1 on ${bgName}, ` +
          `switched to ${black > white ? "black" : "white"}`,
      );
    }
  }
  // A product color gives way to its label, so that a button reads in solid and in glass (decision 0020).
  const primary = colors.get("primary");
  const swapped = out["primary-foreground"];
  const onPrimary = typeof swapped === "string" ? parseColor(swapped) : colors.get("primary-foreground");
  if (deepenPrimary && primary && onPrimary && contrast(onPrimary, primary) < ACCENT_LABEL_CONTRAST) {
    out.primary = formatOklch(toOklch(lightnessToContrast(primary, onPrimary, ACCENT_LABEL_CONTRAST)));
    adjustments.push(`${appearance}: primary moved along lightness to give its label ${ACCENT_LABEL_CONTRAST}:1`);
  }
  const background = colors.get("background");
  const ink = colors.get("primary-ink");
  if (background && ink && contrast(ink, background) < CONTRAST_MIN.large) {
    const moved = lightnessToContrast(ink, background, CONTRAST_MIN.large);
    out["primary-ink"] = formatOklch(toOklch(moved));
    adjustments.push(`${appearance}: primary-ink moved along lightness to reach 3:1 on background`);
  }
  return out;
}

/** Quiet fills a theme may write as a veil of ink, to sit on any layer. */
const VEILS = [
  "field",
  "groove",
  "muted",
  "secondary",
  "accent",
  "selection",
  "primary-subtle",
  "info-subtle",
  "success-subtle",
  "warning-subtle",
  "destructive-subtle",
] as const;

/**
 * The veils of one appearance as the opaque colors they make on the layer nearest to them in lightness, so that a
 * control stands out from every layer and its label reads over a picture.
 */
function flattenVeils(theme: CssVarSection, section: CssVarSection, appearance: Appearance): CssVarSection {
  const colors = evaluateColors(theme, section);
  const behind = colors.get(appearance === "light" ? "chrome" : "layer-float-bg");
  if (!behind) return {};
  return Object.fromEntries(
    VEILS.flatMap((name) => {
      const color = colors.get(name);
      if (!color || color.a <= 0 || color.a >= 1) return [];
      return [[name, formatOklch(toOklch(flatten(color, behind)))]];
    }),
  );
}

/** Every layer as the opaque color it makes on the page, for a look that lets nothing through. */
function flattenLayers(theme: CssVarSection, section: CssVarSection): CssVarSection {
  const colors = evaluateColors(theme, section);
  const out: CssVarSection = {};
  let page = colors.get("background");
  for (const layer of LAYERS) {
    const token = `layer-${layer}-bg`;
    const color = colors.get(token);
    if (!page || !color) continue;
    const flat = flatten(color, page);
    if (color.a < 1) out[token] = formatOklch(toOklch(flat));
    if (layer === "base") page = flat;
  }
  return out;
}

/** Resolves a theme file into the flat cssVars and `ui` values the runtime uses. */
export function resolveTheme(file: ThemeFile, options: ResolveOptions = {}): ResolvedTheme {
  const parent = parentOf(file, options.builtins);
  const own = overParent(parent, file);
  const modes = own.ui.modes ?? {};
  const contrastHigh = Boolean(options.contrastHigh);
  const adjustments: string[] = [];

  const sizing = options.touch ? "input-touch" : options.compact ? "density-compact" : undefined;
  const theme = merge(
    BASE_CSS_VARS.theme,
    own.cssVars.theme,
    sizing && BASE_MODES[sizing]?.theme,
    sizing && modes[sizing]?.theme,
  );

  const resolveAppearance = (appearance: Appearance): CssVarSection => {
    const written = merge<CssVarSection>(own.cssVars[appearance], sizing && modes[sizing]?.[appearance]);
    let section = merge<CssVarSection>(
      BASE_CSS_VARS[appearance],
      written,
      options.accent && { primary: options.accent[appearance] },
      contrastHigh ? BASE_MODES["contrast-high"]?.[appearance] : undefined,
      contrastHigh ? modes["contrast-high"]?.[appearance] : undefined,
      options.systemAccent ? { "system-accent": options.systemAccent } : undefined,
    );
    const add = (more: CssVarSection) => {
      section = merge(section, more);
    };
    if (own.ui.dynamicSurface) add(deriveTonalSurface(theme, section, appearance, contrastHigh));
    add(materializeRelativeColors(theme, section));
    if (appearance === "dark" && !own.ui.dynamicSurface) add(deriveDarkLayers(theme, section, written));
    add(deriveTerminal(theme, section, appearance));
    add(deriveSyntax(theme, section));
    const deepen = options.accent !== undefined && !options.exactAccent;
    add(guaranteeLegibility(theme, section, appearance, adjustments, deepen));
    if (contrastHigh) {
      // The layers first: a veil is mixed onto one of them.
      add(flattenLayers(theme, section));
      add(flattenVeils(theme, section, appearance));
    }
    return section;
  };
  const light = resolveAppearance("light");
  const dark = resolveAppearance("dark");

  const layers = merge<UiSection["layers"] & {}>(
    Object.fromEntries(LAYERS.map((layer) => [layer, {}])),
    BASE_LAYERS,
    own.ui.layers,
  ) as ResolvedTheme["layers"];
  delete layers.base.shadow;
  const controls = merge<ControlsSettings>(BASE_CONTROLS, own.ui.controls) as ResolvedControls;
  if (contrastHigh) {
    // High contrast draws every layer solid.
    for (const layer of LAYERS) delete layers[layer].filter;
    // Cards and overlays get a strong line, which the light on their edge would double.
    for (const layer of ["content", "modal", "float"] as const) {
      const { shadow } = layers[layer];
      if (typeof shadow === "string") layers[layer].shadow = dropLight(shadow);
      else if (shadow) layers[layer].shadow = withoutLight(shadow);
    }
    controls.tooltipShadow = withoutLight(controls.tooltipShadow);
    // A half-transparent halo is too faint for high contrast, which draws the solid ring.
    if (controls.focusStyle === "halo") controls.focusStyle = "ring";
  }
  const { from, ...trigger } = controls.faces.trigger ?? {};
  if (from) controls.faces.trigger = merge(controls.faces[from], trigger);

  const readers = {
    light: paintReader(evaluateColors(theme, light), own.ui.paints?.light),
    dark: paintReader(evaluateColors(theme, dark), own.ui.paints?.dark),
  };
  return {
    id: file.ui.id,
    cssVars: { theme, light, dark },
    layers: materialize(layers, readers),
    motion: merge(BASE_MOTION, own.ui.motion as Required<Motion> | undefined),
    controls: materialize(controls, readers),
    adjustments,
  };
}
