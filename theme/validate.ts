// The import checks of docs/design/tokens-and-themes.md, "Checks on import": format, completeness,
// references, contrast and safety. Built-in themes pass the same checks (the gate runs them on every
// file in theme/themes/). Pure, with no NSH import.

import { BASE_CSS_VARS, BASE_MODES, SIZE_FLOORS } from "./base";
import { contrast, cssFunction, parseColor } from "./color";
import {
  COMPONENT_OVERRIDES,
  CONTRAST_MIN,
  CONTRAST_PAIRS,
  type CssVarSection,
  MATERIALS,
  NSH_KEPT,
  REQUIRED_COLORS,
  SPEC_VERSION,
  SYNTAX_KEYS,
  TERMINAL_COLORS,
  type ThemeFile,
} from "./format";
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
  for (const [layer, settings] of Object.entries(file.ui.layers ?? {})) {
    const material = settings?.material;
    if (material !== undefined && !(MATERIALS as readonly string[]).includes(material)) {
      errors.push({
        check: "format",
        message: `ui.layers.${layer}.material: ${JSON.stringify(material)} is not one of ${MATERIALS.join(", ")}`,
      });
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
  for (const size of ["control-sm", "control-md", "control-lg"]) {
    const p = px(file.cssVars.theme?.[size]);
    const t = px(touch[size]);
    if (p !== null && p < SIZE_FLOORS.pointer)
      errors.push({ check: "format", message: `${size} is under ${SIZE_FLOORS.pointer} points` });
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
        const bg = colors.get(pair.bg);
        if (!fg || !bg) continue;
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
