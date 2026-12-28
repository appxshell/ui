// The import checks of docs/design/tokens-and-themes.md, "Checks on import": format, completeness,
// references, contrast and safety. Built-in themes pass the same checks (the gate runs them on every
// file in theme/presets/). Pure, with no NSH import.

import { BASE_CSS_VARS, BASE_MODES, SIZE_FLOORS } from "./base";
import { contrast, cssFunction, mix, parseColor } from "./color";
import {
  type ColorFinish,
  COMPONENT_OVERRIDES,
  CONTRAST_MIN,
  CONTRAST_PAIRS,
  type CssVarSection,
  type FaceRecipe,
  MATERIALS,
  NSH_KEPT,
  type PartFinish,
  REQUIRED_COLORS,
  SPEC_VERSION,
  SYNTAX_KEYS,
  TERMINAL_COLORS,
  type ThemeFile,
  WINDOW_BACKDROPS,
} from "./format";
import { IOS_BACKDROP_MATERIALS, MACOS_BACKDROP_MATERIALS, MATERIAL_PRESETS, RIM_MODES } from "./material";
import { evaluateColors, parentOf, type ResolveOptions, resolveTheme } from "./resolve";

export type Finding = { check: "format" | "completeness" | "references" | "contrast" | "safety"; message: string };

export type ValidationResult = {
  /** Findings that reject the file. */
  errors: Finding[];
  /** Findings that only warn: unknown tokens (dropped), extended color group contrast. */
  warnings: Finding[];
};

const MAX_BYTES = 1024 * 1024;

/** Every token name the spec defines. A name outside it is ignored with a warning. */
export function knownToken(name: string): boolean {
  if (KNOWN.has(name)) return true;
  if (/^system-(accent|dynamic-[a-z0-9-]+)$/.test(name)) return true;
  if (/^radius-(xs|sm|md|lg|xl|2xl|3xl|4xl)$/.test(name)) return true;
  if (name.startsWith("syntax-")) return true;
  return false;
}

const KNOWN = new Set<string>([
  ...Object.keys(BASE_CSS_VARS.theme ?? {}),
  ...Object.keys(BASE_CSS_VARS.light ?? {}),
  ...Object.keys(BASE_MODES["input-touch"]?.theme ?? {}),
  ...REQUIRED_COLORS,
  ...COMPONENT_OVERRIDES,
  ...NSH_KEPT,
  "info",
  "success",
  "warning",
  "syntax",
  ...TERMINAL_COLORS.flatMap((c) => [`terminal-${c}`, `terminal-bright-${c}`]),
]);

/** Whether `value` is a CSS value NSH can read for a token: a color, a length, a number or a font. */
function readable(name: string, value: unknown): boolean {
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value !== "string") return false;
  const v = value.trim();
  if (name.startsWith("font-") && !name.startsWith("font-weight")) return v.length > 0 && !/[;{}<>]/.test(v);
  if (/^-?\d*\.?\d+(px)?$/.test(v)) return true;
  if (/^calc\(.+\)$/.test(v)) return true;
  const fn = cssFunction(v);
  if (fn?.name === "var") return true;
  return parseColor(v, () => ({ r: 0, g: 0, b: 0, a: 1 })) !== null;
}

function* sections(file: ThemeFile): Generator<[string, CssVarSection | undefined]> {
  yield ["cssVars.theme", file.cssVars.theme];
  yield ["cssVars.light", file.cssVars.light];
  yield ["cssVars.dark", file.cssVars.dark];
  const modes = file.ui.modes ?? {};
  yield ["ui.modes.contrast-high.light", modes["contrast-high"]?.light];
  yield ["ui.modes.contrast-high.dark", modes["contrast-high"]?.dark];
  yield ["ui.modes.input-touch.theme", modes["input-touch"]?.theme];
  yield ["ui.modes.density-compact.theme", modes["density-compact"]?.theme];
}

function px(value: unknown): number | null {
  if (typeof value === "number") return value;
  if (typeof value === "string" && /^\d*\.?\d+px$/.test(value.trim())) return Number.parseFloat(value);
  return null;
}

/** Runs every import check on a theme file's text. */
export function validateTheme(text: string, options: ResolveOptions = {}): ValidationResult & { file?: ThemeFile } {
  const errors: Finding[] = [];
  const warnings: Finding[] = [];

  // Safety: data only, nothing fetched, small.
  if (new TextEncoder().encode(text).length > MAX_BYTES) errors.push({ check: "safety", message: "larger than 1 MB" });
  const scanned = text.replaceAll(/"homepage"\s*:\s*"[^"]*"/g, "");
  if (/url\(|https?:\/\/|<script|javascript:/i.test(scanned)) {
    errors.push({ check: "safety", message: "references an external file, URL or script" });
  }
  let file: ThemeFile;
  try {
    file = JSON.parse(text) as ThemeFile;
  } catch (e) {
    return { errors: [...errors, { check: "format", message: `not JSON: ${(e as Error).message}` }], warnings };
  }
  if (!file.ui || !file.cssVars) {
    return { errors: [...errors, { check: "format", message: "needs a `ui` and a `cssVars` section" }], warnings };
  }

  // Format.
  for (const field of ["id", "name", "version", "spec", "kind"] as const) {
    if (file.ui[field] === undefined) errors.push({ check: "format", message: `ui.${field} is required` });
  }
  if (file.ui.spec !== undefined && file.ui.spec !== SPEC_VERSION) {
    errors.push({
      check: "format",
      message: `ui.spec ${file.ui.spec} is not a version this ui reads (${SPEC_VERSION})`,
    });
  }
  if (file.ui.kind === "platform" && !file.ui.platform) {
    errors.push({ check: "format", message: "ui.platform is required for a platform theme" });
  }
  if (file.ui.dynamicSurface !== undefined && typeof file.ui.dynamicSurface !== "boolean") {
    errors.push({ check: "format", message: "ui.dynamicSurface must be a boolean" });
  }
  const ctl = file.ui.controls;
  const NON_OKLCH = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(/;
  const checkPaint = (where: string, value: unknown) => {
    if (value === undefined) return;
    if (typeof value !== "string") {
      errors.push({ check: "format", message: `${where}: expected a color or token string` });
      return;
    }
    const v = value.trim();
    if (v.startsWith("token:")) {
      const ref = v.slice(6);
      if (!knownToken(ref)) errors.push({ check: "references", message: `${where}: unknown token reference ${v}` });
      return;
    }
    if (NON_OKLCH.test(v)) {
      errors.push({ check: "format", message: `${where}: color must use OKLCH (${v})` });
      return;
    }
    if (v === "transparent") return;
    if (parseColor(v, () => ({ r: 0, g: 0, b: 0, a: 1 })) === null) {
      errors.push({ check: "format", message: `${where}: ${JSON.stringify(value)} is not a valid OKLCH color` });
    }
  };
  const checkShadow = (where: string, value: unknown) => {
    if (value === undefined) return;
    if (typeof value !== "string") {
      errors.push({ check: "format", message: `${where}: expected a CSS shadow string` });
      return;
    }
    if (NON_OKLCH.test(value)) {
      errors.push({ check: "format", message: `${where}: shadow colors must use OKLCH` });
    }
  };
  const checkRecipe = (where: string, recipe: FaceRecipe | undefined) => {
    if (!recipe) return;
    checkPaint(`${where}.background`, recipe.background);
    checkPaint(`${where}.border`, recipe.border);
    checkPaint(`${where}.borderTop`, recipe.borderTop);
    checkPaint(`${where}.borderBottom`, recipe.borderBottom);
    checkShadow(`${where}.shadow`, recipe.shadow);
  };
  if (ctl) {
    const checkEnum = (field: string, value: unknown, allowed: readonly string[]) => {
      if (value !== undefined && (typeof value !== "string" || !allowed.includes(value))) {
        errors.push({
          check: "format",
          message: `ui.controls.${field}: ${JSON.stringify(value)} is not one of ${allowed.join(", ")}`,
        });
      }
    };
    checkEnum("material", ctl.material, ["glass", "none"]);
    checkEnum("cornerCurve", ctl.cornerCurve, ["continuous", "circular"]);
    checkEnum("fieldEdge", ctl.fieldEdge, ["box", "bevel-underline", "filled-underline"]);
    checkEnum("listSelectedMark", ctl.listSelectedMark, ["tint", "bar", "capsule"]);
    checkEnum("tabIndicator", ctl.tabIndicator, ["line", "pill", "fill"]);
    checkEnum("spinnerKind", ctl.spinnerKind, ["ring", "spokes", "arc"]);
    checkEnum("progressSweep", ctl.progressSweep, ["pingpong", "dual"]);
    checkEnum("focusStyle", ctl.focusStyle, ["ring", "halo", "double", "underline"]);
    checkEnum("tooltipSurface", ctl.tooltipSurface, ["popover", "inverse"]);
    checkEnum("badgeShape", ctl.badgeShape, ["control", "pill"]);
    checkEnum("segmentedCapsule", ctl.segmentedCapsule, ["never", "touch", "always"]);
    checkEnum("menuHighlight", ctl.menuHighlight, ["accent", "selection", "primary"]);
    checkEnum("menuSelectedMark", ctl.menuSelectedMark, ["check", "pill"]);
    checkEnum("switch.style", ctl.switch?.style, ["default", "outlined", "borderless", "tonal"]);
    checkEnum("switch.thumbInteraction", ctl.switch?.thumbInteraction, ["subtle", "lift", "stretch"]);
    checkEnum("slider.style", ctl.slider?.style, ["default", "pill", "ringed", "tonal"]);
    checkEnum("slider.thumbInteraction", ctl.slider?.thumbInteraction, ["scale", "lift", "ring"]);
    checkEnum("choice.radioDotInteraction", ctl.choice?.radioDotInteraction, ["none", "settle", "scale"]);

    checkPaint("ui.controls.scrimColor", ctl.scrimColor);
    checkShadow("ui.controls.tooltipShadow.light", ctl.tooltipShadow?.light);
    checkShadow("ui.controls.tooltipShadow.dark", ctl.tooltipShadow?.dark);
    checkShadow("ui.controls.glassSheen.clear.light", ctl.glassSheen?.clear?.light);
    checkShadow("ui.controls.glassSheen.clear.dark", ctl.glassSheen?.clear?.dark);
    checkShadow("ui.controls.glassSheen.regular.light", ctl.glassSheen?.regular?.light);
    checkShadow("ui.controls.glassSheen.regular.dark", ctl.glassSheen?.regular?.dark);
    for (const mode of ["light", "dark"] as const) {
      checkPaint(`ui.controls.focusDouble.${mode}.inner`, ctl.focusDouble?.[mode]?.inner);
      checkPaint(`ui.controls.focusDouble.${mode}.outer`, ctl.focusDouble?.[mode]?.outer);
      checkPaint(`ui.controls.switch.trackOff.${mode}`, ctl.switch?.trackOff?.[mode]);
      checkPaint(`ui.controls.switch.thumbOff.${mode}`, ctl.switch?.thumbOff?.[mode]);
      checkShadow(`ui.controls.switch.thumbShadow.${mode}`, ctl.switch?.thumbShadow?.[mode]);
      checkPaint(`ui.controls.slider.trackFill.${mode}`, ctl.slider?.trackFill?.[mode]);
      checkPaint(`ui.controls.slider.thumbFill.${mode}`, ctl.slider?.thumbFill?.[mode]);
      checkPaint(`ui.controls.slider.thumbBorder.${mode}`, ctl.slider?.thumbBorder?.[mode]);
      checkShadow(`ui.controls.slider.thumbShadow.${mode}`, ctl.slider?.thumbShadow?.[mode]);
    }
    if (ctl.materials) {
      const allowedPresets = MATERIAL_PRESETS as readonly string[];
      for (const [preset, spec] of Object.entries(ctl.materials)) {
        if (!allowedPresets.includes(preset)) {
          errors.push({
            check: "format",
            message: `ui.controls.materials.${preset}: not one of ${allowedPresets.join(", ")}`,
          });
          continue;
        }
        if (!spec || typeof spec !== "object") continue;
        if (spec.blur !== undefined && (typeof spec.blur !== "number" || spec.blur < 0))
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.blur must be >= 0` });
        if (spec.lightSat !== undefined && (typeof spec.lightSat !== "number" || spec.lightSat <= 0))
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.lightSat must be > 0` });
        if (spec.darkSat !== undefined && (typeof spec.darkSat !== "number" || spec.darkSat <= 0))
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.darkSat must be > 0` });
        if (
          spec.darkGain !== undefined &&
          (typeof spec.darkGain !== "number" || spec.darkGain <= 0 || spec.darkGain > 2)
        )
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.darkGain must be in (0, 2]` });
        if (
          spec.tintScale !== undefined &&
          (typeof spec.tintScale !== "number" || spec.tintScale < 0 || spec.tintScale > 1)
        )
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.tintScale must be in [0, 1]` });
        if (spec.refract !== undefined && (typeof spec.refract !== "number" || spec.refract < 0))
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.refract must be >= 0` });
        if (spec.bevel !== undefined && (typeof spec.bevel !== "number" || spec.bevel < 0))
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.bevel must be >= 0` });
        if (
          spec.dispersion !== undefined &&
          (typeof spec.dispersion !== "number" || spec.dispersion < 0 || spec.dispersion > 1)
        )
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.dispersion must be in [0, 1]` });
        if (
          spec.rimShine !== undefined &&
          (typeof spec.rimShine !== "number" || spec.rimShine < 0 || spec.rimShine > 1.5)
        )
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.rimShine must be in [0, 1.5]` });
        if (
          spec.innerShade !== undefined &&
          (typeof spec.innerShade !== "number" || spec.innerShade < 0 || spec.innerShade > 1)
        )
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.innerShade must be in [0, 1]` });
        if (spec.noise !== undefined && (typeof spec.noise !== "number" || spec.noise < 0 || spec.noise > 0.2))
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.noise must be in [0, 0.2]` });
        if (
          spec.luminosity !== undefined &&
          (typeof spec.luminosity !== "number" || spec.luminosity < 0 || spec.luminosity > 1)
        )
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.luminosity must be in [0, 1]` });
        if (spec.dim !== undefined && (typeof spec.dim !== "number" || spec.dim <= 0 || spec.dim > 1.5))
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.dim must be in (0, 1.5]` });
        if (spec.preferShader !== undefined && typeof spec.preferShader !== "boolean")
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.preferShader must be boolean` });
        if (spec.windowsBlur !== undefined && typeof spec.windowsBlur !== "boolean")
          errors.push({ check: "format", message: `ui.controls.materials.${preset}.windowsBlur must be boolean` });
        checkEnum(`materials.${preset}.rimMode`, spec.rimMode, RIM_MODES);
        checkEnum(`materials.${preset}.nativeGlass`, spec.nativeGlass, ["clear", "regular", "none"]);
        checkEnum(`materials.${preset}.iosMaterial`, spec.iosMaterial, IOS_BACKDROP_MATERIALS);
        checkEnum(`materials.${preset}.macosMaterial`, spec.macosMaterial, MACOS_BACKDROP_MATERIALS);
      }
    }
    for (const [name, finish] of Object.entries(ctl.finishes ?? {})) {
      if (!["filled", "track", "knob"].includes(name)) {
        errors.push({
          check: "format",
          message: `ui.controls.finishes.${name}: not one of filled, track, knob`,
        });
        continue;
      }
      for (const mode of ["light", "dark"] as const) {
        const recipe: ColorFinish & PartFinish = finish?.[mode] ?? {};
        const where = `ui.controls.finishes.${name}.${mode}`;
        checkPaint(`${where}.background`, recipe.background);
        checkPaint(`${where}.small`, recipe.small);
        checkPaint(`${where}.border`, recipe.border);
        checkShadow(`${where}.shadow`, recipe.shadow);
        const glass: unknown = recipe.glass;
        if (glass !== undefined && (typeof glass !== "number" || !(glass > 0 && glass <= 1)))
          errors.push({ check: "format", message: `${where}.glass must be in (0, 1]` });
      }
    }
    for (const mode of ["light", "dark"] as const) {
      for (const [name, value] of Object.entries(ctl.glassFills?.[mode] ?? {})) {
        const where = `ui.controls.glassFills.${mode}.${name}`;
        if (name === "status") {
          if (typeof value !== "number" || !(value > 0 && value <= 1))
            errors.push({ check: "format", message: `${where} must be in (0, 1]` });
        } else if (["neutral", "field", "fieldLine", "track"].includes(name)) checkPaint(where, value);
        else errors.push({ check: "format", message: `${where}: not one of neutral, field, fieldLine, track, status` });
      }
    }
    if (ctl.faces) {
      for (const slot of ["well", "card", "segmentedTrack", "segmentedPlate", "textField"] as const) {
        const entry = ctl.faces[slot];
        if (!entry) continue;
        checkRecipe(`ui.controls.faces.${slot}.light`, entry.light);
        checkRecipe(`ui.controls.faces.${slot}.dark`, entry.dark);
      }
      for (const slot of ["primary", "destructive", "secondary", "trigger", "ghost", "listRow"] as const) {
        const entry = ctl.faces[slot];
        if (!entry) continue;
        for (const mode of ["light", "dark"] as const) {
          const face = entry[mode];
          if (!face) continue;
          for (const st of ["rest", "hover", "active", "disabled"] as const) {
            checkRecipe(`ui.controls.faces.${slot}.${mode}.${st}`, face[st]);
          }
        }
      }
    }
  }
  const KNOWN_MODES = new Set(["contrast-high", "input-touch", "density-compact"]);
  for (const mode of Object.keys(file.ui.modes ?? {})) {
    if (!KNOWN_MODES.has(mode)) {
      warnings.push({ check: "format", message: `ui.modes.${mode} is not a known mode; ignored` });
    }
  }
  if (
    file.ui.window?.backdrop !== undefined &&
    !(WINDOW_BACKDROPS as readonly string[]).includes(file.ui.window.backdrop)
  ) {
    errors.push({
      check: "format",
      message: `ui.window.backdrop: ${JSON.stringify(file.ui.window.backdrop)} is not one of ${WINDOW_BACKDROPS.join(", ")}`,
    });
  }
  for (const [layer, settings] of Object.entries(file.ui.layers ?? {})) {
    const material = settings?.material;
    const named: [string, string | undefined][] =
      typeof material === "object" && material !== null
        ? [
            ["material.light", material.light],
            ["material.dark", material.dark],
          ]
        : [["material", material]];
    for (const [key, name] of named) {
      if (name !== undefined && !(MATERIALS as readonly string[]).includes(name)) {
        errors.push({
          check: "format",
          message: `ui.layers.${layer}.${key}: ${JSON.stringify(name)} is not one of ${MATERIALS.join(", ")}`,
        });
      }
      if ((layer === "base" || layer === "content") && name !== undefined && name !== "none") {
        errors.push({
          check: "format",
          message: `ui.layers.${layer}.${key}: ${layer} is always opaque; only chrome, modal and float take a material`,
        });
      }
    }
    const border = settings?.border;
    if (typeof border === "string") checkPaint(`ui.layers.${layer}.border`, border);
    else if (border && typeof border === "object") {
      checkPaint(`ui.layers.${layer}.border.light`, border.light);
      checkPaint(`ui.layers.${layer}.border.dark`, border.dark);
    }
    const shadow = settings?.shadow;
    if (typeof shadow === "string") checkShadow(`ui.layers.${layer}.shadow`, shadow);
    else if (shadow && typeof shadow === "object") {
      checkShadow(`ui.layers.${layer}.shadow.light`, shadow.light);
      checkShadow(`ui.layers.${layer}.shadow.dark`, shadow.dark);
    }
  }
  for (const [where, section] of sections(file)) {
    for (const [name, value] of Object.entries(section ?? {})) {
      if (name === "syntax") {
        for (const key of Object.keys(value as object)) {
          if (!(SYNTAX_KEYS as readonly string[]).includes(key)) {
            warnings.push({ check: "format", message: `${where}.syntax.${key} is not a syntax key; ignored` });
          }
        }
        continue;
      }
      if (!knownToken(name)) {
        warnings.push({ check: "format", message: `${where}.${name} is not a token in the spec; ignored` });
        continue;
      }
      if (!readable(name, value))
        errors.push({ check: "format", message: `${where}.${name}: ${JSON.stringify(value)} is no value NSH reads` });
    }
  }
  const touch = file.ui.modes?.["input-touch"]?.theme ?? {};
  const compact = file.ui.modes?.["density-compact"]?.theme ?? {};
  for (const size of ["control-sm", "control-md", "control-lg"]) {
    const p = px(file.cssVars.theme?.[size]);
    const c = px(compact[size]);
    const t = px(touch[size]);
    if (p !== null && p < SIZE_FLOORS.pointer)
      errors.push({ check: "format", message: `${size} is under ${SIZE_FLOORS.pointer} points` });
    if (c !== null && c < SIZE_FLOORS.pointer)
      errors.push({ check: "format", message: `compact ${size} is under ${SIZE_FLOORS.pointer} points` });
    if (t !== null && t < SIZE_FLOORS.touch)
      errors.push({ check: "format", message: `touch ${size} is under ${SIZE_FLOORS.touch} points` });
  }
  const hit = px(touch["hit-min"]);
  if (hit !== null && hit < SIZE_FLOORS.hit)
    errors.push({ check: "format", message: `touch hit-min is under ${SIZE_FLOORS.hit}` });
  for (const shared of [
    "text-caption",
    "text-detail",
    "text-body",
    "text-label",
    "text-title",
    "text-headline",
    "text-display",
  ]) {
    for (const [where, section] of sections(file)) {
      if (section?.[shared] !== undefined || section?.[`${shared}--line-height`] !== undefined) {
        errors.push({
          check: "format",
          message: `${where}.${shared}: font size and line height are shared by every theme`,
        });
      }
    }
  }

  // Completeness.
  let parent: ThemeFile | undefined;
  try {
    parent = parentOf(file, options.builtins);
  } catch (e) {
    errors.push({ check: "completeness", message: (e as Error).message });
  }
  if (
    parent &&
    options.builtins &&
    !options.builtins.some((b) => b.ui.id === file.ui.extends && b.ui.kind !== "user")
  ) {
    errors.push({ check: "completeness", message: "only a built-in theme can be extended" });
  }
  if (!file.ui.extends) {
    for (const appearance of ["light", "dark"] as const) {
      for (const name of REQUIRED_COLORS) {
        if (file.cssVars[appearance]?.[name] === undefined) {
          errors.push({ check: "completeness", message: `${appearance}.${name} is required` });
        }
      }
    }
  }
  if (errors.length > 0) return { errors, warnings, file };

  // References and contrast, on the resolved theme.
  for (const contrastHigh of [false, true]) {
    const resolved = resolveTheme(file, { ...options, contrastHigh });
    for (const appearance of ["light", "dark"] as const) {
      const section = resolved.cssVars[appearance];
      const theme = resolved.cssVars.theme;
      if (!contrastHigh) {
        for (const [name, value] of Object.entries({ ...theme, ...section })) {
          if (typeof value !== "string") continue;
          for (const m of value.matchAll(/var\(--([a-z0-9-]+)/g)) {
            if (!knownToken(m[1]!))
              errors.push({ check: "references", message: `${appearance}.${name} names --${m[1]}, no token` });
          }
          for (const m of value.matchAll(/\{([a-z0-9-]+)\}/g)) {
            if (!knownToken(m[1]!))
              errors.push({ check: "references", message: `${appearance}.${name} names {${m[1]}}, no token` });
          }
        }
        const colors = evaluateColors(theme, section);
        for (const name of Object.keys(section)) {
          const v = section[name];
          if (typeof v === "string" && v.includes("var(") && !colors.has(name) && !name.startsWith("syntax")) {
            errors.push({
              check: "references",
              message: `${appearance}.${name}: its var() chain does not end in a color`,
            });
          }
        }
      }
      const colors = evaluateColors(theme, section);
      const tag = `${appearance}${contrastHigh ? " high contrast" : ""}`;
      for (const pair of CONTRAST_PAIRS) {
        const fg = colors.get(pair.fg);
        const fill = colors.get(pair.bg);
        if (!fg || !fill) continue;
        // A translucent fill reads over the page it sits on.
        const page = colors.get("background");
        const bg = fill.a < 1 && page ? mix({ ...fill, a: 1 }, page, fill.a, "srgb") : fill;
        const min = pair.min === "body" && contrastHigh ? CONTRAST_MIN["body-high"] : CONTRAST_MIN[pair.min];
        const ratio = contrast(fg, bg);
        if (ratio < min) {
          errors.push({
            check: "contrast",
            message: `${tag}: ${pair.fg} on ${pair.bg} is ${ratio.toFixed(2)}:1, needs ${min}:1`,
          });
        }
      }
      const bg = colors.get("terminal-bg");
      for (const c of TERMINAL_COLORS) {
        for (const name of [`terminal-${c}`, `terminal-bright-${c}`]) {
          const fg = colors.get(name);
          if (!fg || !bg || c === "black" || c === "white") continue;
          const ratio = contrast(fg, bg);
          if (ratio < CONTRAST_MIN.large) {
            warnings.push({ check: "contrast", message: `${tag}: ${name} on terminal-bg is ${ratio.toFixed(2)}:1` });
          }
        }
      }
    }
  }
  return { errors, warnings, file };
}
