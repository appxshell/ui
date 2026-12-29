// Runtime resolution, steps 3 to 5 of docs/design/tokens-and-themes.md, "Runtime resolution": merge the
// base theme, the inherited built-in theme, this file, the app's accent, the active modes and the system
// values into one flat set of cssVars; then guarantee legibility. Pure: `ui/core` hands the result to
// NSH's `setTheme`, and the checks call it outside an app.

import { BASE_CONTROLS, BASE_CSS_VARS, BASE_LAYERS, BASE_MODES, BASE_MOTION, type ResolvedControls } from "./base";
import {
  contrast,
  formatOklch,
  fromOklch,
  lightnessToContrast,
  mix,
  over,
  parseColor,
  type Rgba,
  toOklch,
} from "./color";
import {
  type AppearanceValue,
  CONTRAST_MIN,
  type ControlFaces,
  type ControlFinishes,
  type ControlsSettings,
  type CssVars,
  type CssVarSection,
  type FaceRecipe,
  type InteractiveFace,
  type Layer,
  LAYERS,
  type LayerSettings,
  type Material,
  type Motion,
  TERMINAL_COLORS,
  type ThemeFile,
  type WindowBackdrop,
} from "./format";
import { MATERIAL_PRESETS } from "./material";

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
  /** Draws the accent exactly as given, for one that is the user's own choice in the system (decision 0015). */
  exactAccent?: boolean;
  /** The system accent color, written as `system-accent` (NSH's `accentColor()`). */
  systemAccent?: string | null;
};

export type ResolvedTheme = {
  id: string;
  /** Window-level system backdrop (e.g. `"window"` for Windows 11 Mica, `"sidebar"` for macOS vibrancy). */
  window: { backdrop: WindowBackdrop };
  /** Flat NSH cssVars, ready for `setTheme`: expressions kept, so host overrides cascade. */
  cssVars: Required<Pick<CssVars, "theme" | "light" | "dark">>;
  /** Each layer's settings, with the material of both appearances written out. */
  layers: {
    [L in Layer]: Omit<LayerSettings, MaterialField> & Record<MaterialField, Record<Appearance, Material>>;
  };
  motion: Required<Motion>;
  /** Resolved theme-driven control geometry, archetypes, focus, and per-state face recipes. */
  controls: ResolvedControls;
  /** What resolution changed to keep text legible, for the theme's notes and the checks. */
  adjustments: string[];
};

/** The settings of a layer that name a material: its own, and those of the parts that may differ from it. */
type MaterialField = "material" | PartMaterialField;
type PartMaterialField = "popupMaterial" | "sideMaterial";

type ModePair<T> = { light?: T; dark?: T };

function mergeModePair<T>(base: ModePair<T> | undefined, override: ModePair<T> | undefined): ModePair<T> | undefined {
  if (!override) return base;
  if (!base) return { ...override };
  return {
    ...(base.light !== undefined || override.light !== undefined ? { light: override.light ?? base.light } : {}),
    ...(base.dark !== undefined || override.dark !== undefined ? { dark: override.dark ?? base.dark } : {}),
  };
}

function mergeModeObject<T extends Record<string, unknown>>(
  base: ModePair<T> | undefined,
  override: ModePair<T> | undefined,
): ModePair<T> | undefined {
  if (!override) return base;
  if (!base) return { ...override };
  return {
    ...(base.light || override.light ? { light: { ...base.light, ...override.light } as T } : {}),
    ...(base.dark || override.dark ? { dark: { ...base.dark, ...override.dark } as T } : {}),
  };
}

function mergeRecipe(base: FaceRecipe | undefined, override: FaceRecipe | undefined): FaceRecipe | undefined {
  if (!override) return base;
  if (!base) return { ...override };
  return { ...base, ...override };
}

function mergeInteractive(
  base: InteractiveFace | undefined,
  override: InteractiveFace | undefined,
): InteractiveFace | undefined {
  if (!override) return base;
  if (!base) return { ...override };
  return {
    ...(base.rest || override.rest ? { rest: mergeRecipe(base.rest, override.rest) } : {}),
    ...(base.hover || override.hover ? { hover: mergeRecipe(base.hover, override.hover) } : {}),
    ...(base.active || override.active ? { active: mergeRecipe(base.active, override.active) } : {}),
    ...(base.disabled || override.disabled ? { disabled: mergeRecipe(base.disabled, override.disabled) } : {}),
  };
}

function mergeInteractiveModes(
  base: ModePair<InteractiveFace> | undefined,
  override: ModePair<InteractiveFace> | undefined,
): ModePair<InteractiveFace> | undefined {
  if (!override) return base;
  if (!base) return { ...override };
  return {
    ...(base.light || override.light ? { light: mergeInteractive(base.light, override.light) } : {}),
    ...(base.dark || override.dark ? { dark: mergeInteractive(base.dark, override.dark) } : {}),
  };
}

function mergeFaces(base: ControlFaces | undefined, override: ControlFaces | undefined): ControlFaces | undefined {
  if (!override) return base;
  if (!base) return { ...override };
  return {
    well: mergeModeObject(base.well, override.well),
    primary: mergeInteractiveModes(base.primary, override.primary),
    destructive: mergeInteractiveModes(base.destructive, override.destructive),
    secondary: mergeInteractiveModes(base.secondary, override.secondary),
    trigger: mergeInteractiveModes(base.trigger, override.trigger),
    ghost: mergeInteractiveModes(base.ghost, override.ghost),
    listRow: mergeInteractiveModes(base.listRow, override.listRow),
    card: mergeModeObject(base.card, override.card),
    segmentedTrack: mergeModeObject(base.segmentedTrack, override.segmentedTrack),
    segmentedPlate: mergeModeObject(base.segmentedPlate, override.segmentedPlate),
    textField: mergeModeObject(base.textField, override.textField),
  };
}

function mergeFinishes(
  base: ControlFinishes | undefined,
  override: ControlFinishes | undefined,
): ControlFinishes | undefined {
  if (!override) return base;
  return {
    filled: mergeModeObject(base?.filled, override.filled),
    track: mergeModeObject(base?.track, override.track),
    knob: mergeModeObject(base?.knob, override.knob),
  };
}

function mergeControls(base: ControlsSettings | undefined, override: ControlsSettings | undefined): ControlsSettings {
  if (!override) return { ...base };
  return {
    ...base,
    ...override,
    focusDouble: mergeModeObject(base?.focusDouble, override.focusDouble),
    tooltipShadow: mergeModePair(base?.tooltipShadow, override.tooltipShadow),
    finishes: mergeFinishes(base?.finishes, override.finishes),
    glassFills: mergeModeObject(base?.glassFills, override.glassFills),
    glassSheen: override.glassSheen
      ? {
          clear: mergeModePair(base?.glassSheen?.clear, override.glassSheen.clear),
          regular: mergeModePair(base?.glassSheen?.regular, override.glassSheen.regular),
        }
      : base?.glassSheen,
    materials: override.materials
      ? Object.fromEntries(
          MATERIAL_PRESETS.filter((k) => Boolean(base?.materials?.[k]) || Boolean(override.materials?.[k])).map((k) => [
            k,
            { ...base?.materials?.[k], ...override.materials?.[k] },
          ]),
        )
      : base?.materials,
    progressHeight: override.progressHeight
      ? { ...base?.progressHeight, ...override.progressHeight }
      : base?.progressHeight,
    menuRowHeight: override.menuRowHeight ? { ...base?.menuRowHeight, ...override.menuRowHeight } : base?.menuRowHeight,
    switch: override.switch
      ? {
          ...base?.switch,
          ...override.switch,
          edge: override.switch.edge ? { ...base?.switch?.edge, ...override.switch.edge } : base?.switch?.edge,
          thumbScale: override.switch.thumbScale
            ? { ...base?.switch?.thumbScale, ...override.switch.thumbScale }
            : base?.switch?.thumbScale,
          trackOff: mergeModePair(base?.switch?.trackOff, override.switch.trackOff),
          thumbOff: mergeModePair(base?.switch?.thumbOff, override.switch.thumbOff),
          thumbShadow: mergeModePair(base?.switch?.thumbShadow, override.switch.thumbShadow),
          sizes: override.switch.sizes ? { ...base?.switch?.sizes, ...override.switch.sizes } : base?.switch?.sizes,
        }
      : base?.switch,
    slider: override.slider
      ? {
          ...base?.slider,
          ...override.slider,
          trackFill: mergeModePair(base?.slider?.trackFill, override.slider.trackFill),
          thumbFill: mergeModePair(base?.slider?.thumbFill, override.slider.thumbFill),
          thumbBorder: mergeModePair(base?.slider?.thumbBorder, override.slider.thumbBorder),
          thumbShadow: mergeModePair(base?.slider?.thumbShadow, override.slider.thumbShadow),
          sizes: override.slider.sizes
            ? {
                pointer: override.slider.sizes.pointer
                  ? { ...base?.slider?.sizes?.pointer, ...override.slider.sizes.pointer }
                  : base?.slider?.sizes?.pointer,
                touch: override.slider.sizes.touch
                  ? { ...base?.slider?.sizes?.touch, ...override.slider.sizes.touch }
                  : base?.slider?.sizes?.touch,
              }
            : base?.slider?.sizes,
        }
      : base?.slider,
    choice: override.choice
      ? {
          ...base?.choice,
          ...override.choice,
          checkboxBox: override.choice.checkboxBox
            ? { ...base?.choice?.checkboxBox, ...override.choice.checkboxBox }
            : base?.choice?.checkboxBox,
          radioOuter: override.choice.radioOuter
            ? { ...base?.choice?.radioOuter, ...override.choice.radioOuter }
            : base?.choice?.radioOuter,
        }
      : base?.choice,
    faces: mergeFaces(base?.faces, override.faces),
  };
}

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

const materialPair = (value: AppearanceValue<Material> | undefined): ModePair<Material> | undefined =>
  typeof value === "string" ? { light: value, dark: value } : value;

/** A child that names a material for one appearance keeps its parent's for the other. */
function mergeLayer(parent: LayerSettings | undefined, child: LayerSettings | undefined): LayerSettings {
  const own = materialPair(child?.material);
  const material = mergeModePair(materialPair(parent?.material), own);
  // A child that names only the layer's material means every part of it, so the parent's exceptions end there.
  const part = (field: PartMaterialField) => {
    const merged = mergeModePair(
      mergeModePair(materialPair(parent?.[field]), own && parent?.[field] ? own : undefined),
      materialPair(child?.[field]),
    );
    return merged ? { [field]: merged } : {};
  };
  return { ...parent, ...child, ...(material ? { material } : {}), ...part("popupMaterial"), ...part("sideMaterial") };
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
      window: { ...parent.ui.window, ...child.ui.window },
      layers: Object.fromEntries(LAYERS.map((l) => [l, mergeLayer(parent.ui.layers?.[l], child.ui.layers?.[l])])),
      motion: { ...parent.ui.motion, ...child.ui.motion },
      controls: mergeControls(parent.ui.controls, child.ui.controls),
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
  const surfaceBorder = contrastHigh ? "var(--border)" : "transparent";

  if (appearance === "light") {
    return {
      background: tone(0.984, 0.006),
      chrome: tone(0.954, 0.015),
      card: tone(0.967, 0.013),
      popover: tone(0.954, 0.015),
      "layer-float-bg": tone(0.954, 0.015),
      "layer-modal-bg": tone(0.9325, 0.016),
      muted: tone(0.914, 0.017),
      // Very low-chroma tinted neutral grey for borderless Secondary buttons (harmonizes with dynamic canvas).
      secondary: tone(0.924, 0.012),
      accent: tone(0.934, 0.024),
      selection: tone(0.895, 0.052),
      border: contrastHigh ? tone(0.42, 0.017) : tone(0.858, 0.016),
      line: contrastHigh ? tone(0.42, 0.017) : tone(0.858, 0.016),
      input: contrastHigh ? tone(0.34, 0.016) : tone(0.565, 0.016),
      ring: tone(0.495, 0.036),
      foreground: tone(0.22, 0.01),
      "secondary-foreground": tone(0.22, 0.014),
      "accent-foreground": tone(0.22, 0.012),
      "muted-foreground": contrastHigh ? tone(0.33, 0.016) : tone(0.415, 0.016),
      "layer-content-border": surfaceBorder,
      "layer-modal-border": surfaceBorder,
      "layer-float-border": surfaceBorder,
    };
  }

  return {
    background: tone(0.187, 0.01),
    chrome: tone(0.2445, 0.014),
    card: tone(0.2265, 0.012),
    popover: tone(0.2445, 0.014),
    "layer-float-bg": tone(0.2445, 0.014),
    "layer-modal-bg": tone(0.286, 0.015),
    muted: tone(0.33, 0.015),
    // Very low-chroma tinted dark neutral grey for borderless Secondary buttons.
    secondary: tone(0.308, 0.012),
    accent: tone(0.296, 0.024),
    selection: tone(0.375, 0.056),
    border: contrastHigh ? tone(0.74, 0.017) : tone(0.355, 0.015),
    line: contrastHigh ? tone(0.74, 0.017) : tone(0.325, 0.015),
    input: contrastHigh ? tone(0.78, 0.015) : tone(0.64, 0.015),
    ring: tone(0.81, 0.036),
    foreground: tone(0.92, 0.01),
    "secondary-foreground": tone(0.925, 0.014),
    "accent-foreground": tone(0.925, 0.012),
    "muted-foreground": contrastHigh ? tone(0.88, 0.016) : tone(0.795, 0.015),
    "layer-content-border": surfaceBorder,
    "layer-modal-border": surfaceBorder,
    "layer-float-border": surfaceBorder,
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

/**
 * Evaluates CSS Relative Color Syntax `oklch(from {token} ...)` inside a resolved appearance section into concrete
 * `oklch(L C H [/ A])` strings so every NSH target renders them reliably.
 */
function materializeRelativeColors(theme: CssVarSection, section: CssVarSection): CssVarSection {
  let hasRelative = false;
  for (const v of Object.values(section)) {
    if (typeof v === "string" && /oklch\(\s*from\s+/i.test(v)) {
      hasRelative = true;
      break;
    }
  }
  if (!hasRelative) return {};
  const colors = evaluateColors(theme, section);
  const out: CssVarSection = {};
  for (const [name, v] of Object.entries(section)) {
    if (typeof v !== "string" || !/oklch\(\s*from\s+/i.test(v)) continue;
    const resolved = colors.get(name);
    if (resolved) out[name] = formatOklch(toOklch(resolved));
  }
  return out;
}

/**
 * Resolves any `oklch(from {token} ...)` strings inside `ui.controls` (faces, focusDouble, trackOff) against evaluated
 * light/dark palettes.
 */
function materializeControlColors(
  controls: typeof BASE_CONTROLS,
  lightColors: Map<string, Rgba>,
  darkColors: Map<string, Rgba>,
): typeof BASE_CONTROLS {
  const resolveStr = (val: string, map: Map<string, Rgba>) => {
    if (!/oklch\(\s*from\s+/i.test(val)) return val;
    const parsed = parseColor(val, (name) => map.get(name) ?? null);
    return parsed ? formatOklch(toOklch(parsed)) : val;
  };
  const walk = (node: unknown, map: Map<string, Rgba> | null): unknown => {
    if (typeof node === "string") return map ? resolveStr(node, map) : node;
    if (Array.isArray(node)) return node.map((item) => walk(item, map));
    if (node && typeof node === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(node)) {
        const nextMap = k === "light" ? lightColors : k === "dark" ? darkColors : map;
        out[k] = walk(v, nextMap);
      }
      return out;
    }
    return node;
  };
  return walk(controls, null) as typeof BASE_CONTROLS;
}

/** Contrast of the label on an app's accent: 4.5:1, and room for what a material lets through. */
const ACCENT_LABEL_CONTRAST = 5;

/** Step 5: keep text legible whatever accent the system or the app gave. */
function guaranteeLegibility(
  theme: CssVarSection,
  section: CssVarSection,
  appearance: Appearance,
  adjustments: string[],
  glass: boolean,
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
  // A product color gives way to its label, so that a button reads in solid and in material (decision 0015).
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
  // Text on glass reads over the realistic backdrop range [background, mix(background, foreground, 0.3)]
  // (as in shadcn-nsh material-resolve), preserving genuine optical clarity instead of turning glass opaque.
  const tint = colors.get("glass-tint");
  const fg = colors.get("foreground");
  if (glass && background && tint && fg) {
    const midBehind: Rgba = {
      r: background.r * 0.7 + fg.r * 0.3,
      g: background.g * 0.7 + fg.g * 0.3,
      b: background.b * 0.7 + fg.b * 0.3,
      a: 1,
    };
    const reads = (a: number) =>
      [background, midBehind].every((behind) => contrast(fg, over({ ...tint, a }, behind)) >= CONTRAST_MIN.body);
    if (!reads(tint.a)) {
      let a = tint.a;
      while (a < 1 && !reads(a)) a = Math.min(1, Math.round((a + 0.01) * 100) / 100);
      out["glass-tint"] = formatOklch(toOklch({ ...tint, a }));
      adjustments.push(`${appearance}: glass-tint thickened from ${tint.a.toFixed(2)} to ${a.toFixed(2)} for text`);
    }
  }
  return out;
}

/** Quiet fills a theme may write as a veil of ink, to sit on any layer. */
const VEILS = [
  "muted",
  "secondary",
  "accent",
  "selection",
  "info-subtle",
  "success-subtle",
  "warning-subtle",
  "destructive-subtle",
] as const;

/**
 * The veils of one appearance as the opaque colors they make on the layer nearest to them in lightness, so that a
 * control stands out from every layer and its label reads over a picture.
 */
function flattenVeils(theme: CssVarSection, section: CssVarSection, appearance: Appearance) {
  const colors = evaluateColors(theme, section);
  const behind = colors.get(appearance === "light" ? "chrome" : "layer-float-bg");
  // Mixed as the renderer lays one over the other, in sRGB.
  const flat = (color: Rgba | null | undefined) =>
    behind && color && color.a > 0 && color.a < 1
      ? formatOklch(toOklch(mix({ ...color, a: 1 }, behind, color.a, "srgb")))
      : undefined;
  return {
    vars: Object.fromEntries(
      VEILS.flatMap((name) => {
        const color = flat(colors.get(name));
        return color ? [[name, color]] : [];
      }),
    ),
    recipe: (recipe: FaceRecipe | undefined): FaceRecipe | undefined => {
      const background = recipe?.background && flat(parseColor(recipe.background, (name) => colors.get(name) ?? null));
      return background ? { ...recipe, background } : recipe;
    },
  };
}

/** The page and the cards as the opaque colors they make on `background`, for a look that lets nothing through. */
function flattenLayers(theme: CssVarSection, section: CssVarSection): CssVarSection {
  const colors = evaluateColors(theme, section);
  const out: CssVarSection = {};
  let behind = colors.get("background");
  for (const token of ["layer-base-bg", "layer-content-bg"]) {
    const color = colors.get(token);
    if (!behind || !color) continue;
    behind = mix({ ...color, a: 1 }, behind, color.a, "srgb");
    if (color.a < 1) out[token] = formatOklch(toOklch(behind));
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
  const sizing = options.touch ? "input-touch" : options.compact ? "density-compact" : undefined;
  if (sizing) theme = merge(theme, BASE_MODES[sizing]?.theme, modes[sizing]?.theme);
  if (options.contrastHigh) {
    light = merge(light, modes["contrast-high"]?.light);
    dark = merge(dark, modes["contrast-high"]?.dark);
  }
  if (options.systemAccent) {
    light = merge(light, { "system-accent": options.systemAccent });
    dark = merge(dark, { "system-accent": options.systemAccent });
  }
  if (own.ui.dynamicSurface) {
    light = merge(light, deriveTonalSurface(theme, light, "light", Boolean(options.contrastHigh)));
    dark = merge(dark, deriveTonalSurface(theme, dark, "dark", Boolean(options.contrastHigh)));
  }

  light = merge(light, materializeRelativeColors(theme, light));
  dark = merge(dark, materializeRelativeColors(theme, dark));
  light = merge(light, deriveTerminal(theme, light, "light"));
  dark = merge(
    dark,
    own.ui.dynamicSurface ? {} : deriveDarkLayers(theme, dark, own.cssVars.dark ?? {}),
    deriveTerminal(theme, dark, "dark"),
  );
  const layers = Object.fromEntries(
    LAYERS.map((l) => {
      const settings = mergeLayer(BASE_LAYERS[l], own.ui.layers?.[l]);
      const material = { light: "none", dark: "none", ...materialPair(settings.material) };
      const part = (field: PartMaterialField) => ({ ...material, ...materialPair(settings[field]) });
      return [l, { ...settings, material, popupMaterial: part("popupMaterial"), sideMaterial: part("sideMaterial") }];
    }),
  ) as ResolvedTheme["layers"];
  delete layers.base.shadow;
  // High contrast draws every translucent layer solid, with the edge line of the tokens, and turns off window backdrop
  // translucency.
  if (options.contrastHigh) {
    for (const l of LAYERS) {
      layers[l].material = { light: "none", dark: "none" };
      layers[l].popupMaterial = layers[l].material;
      layers[l].sideMaterial = layers[l].material;
      delete layers[l].border;
    }
  }
  const windowBackdrop: WindowBackdrop = options.contrastHigh ? "none" : (own.ui.window?.backdrop ?? "none");
  const translucent = (mode: Appearance) =>
    LAYERS.some(
      (l) =>
        l !== "base" &&
        [layers[l].material, layers[l].popupMaterial, layers[l].sideMaterial].some((m) => m[mode] !== "none"),
    );
  const deepen = options.accent !== undefined && !options.exactAccent;
  light = merge(light, guaranteeLegibility(theme, light, "light", adjustments, translucent("light"), deepen));
  dark = merge(dark, guaranteeLegibility(theme, dark, "dark", adjustments, translucent("dark"), deepen));

  const mergedControls = mergeControls(BASE_CONTROLS, own.ui.controls) as typeof BASE_CONTROLS;
  if (options.contrastHigh) {
    const flatLight = flattenVeils(theme, light, "light");
    const flatDark = flattenVeils(theme, dark, "dark");
    light = merge(light, flatLight.vars, flattenLayers(theme, light));
    dark = merge(dark, flatDark.vars, flattenLayers(theme, dark));
    const track = mergedControls.faces?.segmentedTrack;
    if (track) {
      const segmentedTrack = { light: flatLight.recipe(track.light), dark: flatDark.recipe(track.dark) };
      mergedControls.faces = { ...mergedControls.faces, segmentedTrack };
    }
  }
  // A half-transparent halo is too faint for high contrast, which draws the solid ring.
  if (options.contrastHigh && mergedControls.focusStyle === "halo") mergedControls.focusStyle = "ring";
  const resolvedControls = materializeControlColors(
    mergedControls,
    evaluateColors(theme, light),
    evaluateColors(theme, dark),
  );

  return {
    id: file.ui.id,
    window: { backdrop: windowBackdrop },
    cssVars: { theme, light, dark },
    layers,
    motion: { ...BASE_MOTION, ...own.ui.motion },
    controls: resolvedControls,
    adjustments,
  };
}
