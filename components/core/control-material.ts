// What a control is filled with: glass where the theme draws its controls so, else the theme's own fill, frosted where it
// is translucent.

import { platform, type ViewStyle } from "nsh";

import { supportsCssBlur } from "../../theme";
import { formatOklch, mix, parseColor, toOklch } from "../../theme/color";
import { type ControlInteractionProps, denserOver, modeKey, readColor, readPx, setColorAlpha } from "./faces";
import { resolveSurface } from "./material";
import { clampCover, layerPaint, type SurfaceRender } from "./material-plan";
import type { ScopedMaterial } from "./material-scope";
import { glassSwell } from "./motion";
import { currentControls, isContrastHigh } from "./theme";

type StatusTone = "accent" | "info" | "success" | "warning";

export type ControlTone = "neutral" | "field" | "track" | "selected" | "primary" | "destructive" | StatusTone | "error";

export type ResolveControlMaterialOptions = {
  /** The settings of the `MaterialScope` around it. */
  scope?: ScopedMaterial;
  /** The control's own `cover`: the opacity of its fill. A selected one stays solid. */
  cover?: number;
  /** The control has no surface of its own (`ghost`, read-only, a plain line), so it takes no material. */
  bare?: boolean;
  /**
   * What fills the glass: `neutral` takes `secondary` over the glass, `field` and `track` take `field`, `selected` the
   * selection made solid, a role its color, and a status its subtle one.
   */
  tone?: ControlTone;
  /** A `field` with a wrong value, whose line is `destructive`. */
  invalid?: boolean;
  /** Corner radius in points for WGSL SDF & Apple CSS clipping alignment. */
  cornerRadius?: number;
  /** The control reacts to the pointer (default `true`): not when it is disabled, and not a track or a badge. */
  interactive?: boolean;
  /** Whether the control sits inside a translucent material, where it draws solid. */
  nested: boolean;
  /** Allow WGSL `<Shader>` backend (set false after an `onError` GPU pipeline refusal). */
  allowShader?: boolean;
};

/** `color` made opaque in the tone it has over the opaque `layer`, so that no picture behind can hide it. */
function laidOver(color: string, layer: string): string {
  const [top, bottom] = [parseColor(color), parseColor(layer)];
  // Mixed as the renderer lays one over the other, in sRGB.
  return top && bottom ? formatOklch(toOklch(mix({ ...top, a: 1 }, bottom, top.a, "srgb"))) : layer;
}

/** The color of the cards, which the glass of a control is made of too: on a card only the veil in it shows. */
const paper = () => layerPaint("content", modeKey()).tint ?? readColor("card");

const overPaper = (color: string) => laidOver(color, paper());

/** How much of what lies behind the glass of a control its paper covers: enough for a label over a picture. */
const PAPER_ALPHA = 0.5;

/** `veil` over the paper of the glass, as one color. An opaque fill has no paper under it, and is thinned like it. */
function onGlass(veil: string): string {
  const [top, under] = [parseColor(veil), parseColor(paper())];
  if (!top || !under) return veil;
  if (top.a === 1) return setColorAlpha(veil, PAPER_ALPHA);
  const alpha = 1 - (1 - PAPER_ALPHA) * (1 - top.a);
  return setColorAlpha(formatOklch(toOklch(mix({ ...top, a: 1 }, under, top.a / alpha, "srgb"))), alpha);
}

/** Opacity of a color that is no veil of ink: dense enough for its label over any picture, thin enough to take it on. */
const COLOR_ALPHA = 0.7;

/** What fills the glass of a control, at the opacity of `cover` where one is given. */
function controlFill(tone: ControlTone, cover: number | undefined): string {
  const status = cover ?? COLOR_ALPHA;
  switch (tone) {
    case "neutral":
    case "field":
    case "track": {
      const veil = readColor(tone === "neutral" ? "secondary" : "field");
      return cover === undefined ? onGlass(veil) : setColorAlpha(overPaper(veil), cover);
    }
    case "primary":
    case "destructive":
      return cover === undefined ? readColor(tone) : setColorAlpha(readColor(tone), cover);
    case "selected":
      return overPaper(readColor("selection"));
    case "accent":
      return setColorAlpha(overPaper(readColor("primary-subtle")), status);
    case "error":
      return setColorAlpha(overPaper(readColor("destructive-subtle")), status);
    case "info":
    case "success":
    case "warning":
      return setColorAlpha(overPaper(readColor(`${tone}-subtle`)), status);
  }
}

/** The line around a field or a track on glass, which is `destructive` around a wrong value. */
function edgeLine(tone: ControlTone, invalid: boolean): ViewStyle {
  if (tone === "track") return { borderWidth: readPx("stroke-hairline", 1), borderColor: readColor("line") };
  if (tone !== "field") return {};
  return { borderWidth: readPx("stroke-control", 1), borderColor: readColor(invalid ? "destructive" : "line-strong") };
}

/**
 * What the pointer does to a control on glass. Hover lays the theme's `accent` over a quiet fill, and a thin veil of
 * the label's color over the color of a role. Pressing makes the glass light up and swell (`activeStyle` of the
 * surface), except on a field, which never scales: it takes `accent-active`. WGSL paints over the host view, so it
 * draws no veil and only swells.
 */
function pointerStates(render: SurfaceRender, tone: ControlTone): Pick<SurfaceRender, "hoverStyle" | "activeStyle"> {
  if (render.path === "shader") return tone === "field" ? {} : { activeStyle: glassSwell() };
  if (tone === "selected") return {};
  const role = tone === "primary" || tone === "destructive";
  const veiled = (veil: string): ViewStyle => {
    const under = render.style.backgroundImage;
    const image = `linear-gradient(to bottom, ${veil}, ${veil})`;
    return { backgroundImage: typeof under === "string" ? `${image}, ${under}` : image };
  };
  return {
    hoverStyle: veiled(role ? setColorAlpha(readColor(`${tone}-foreground`), 0.12) : readColor("accent")),
    ...(tone === "field" ? { activeStyle: veiled(readColor("accent-active")) } : {}),
  };
}

/**
 * Resolves the glass of a control. `null` means that it draws the theme's own fill: it is `bare`, sits inside a
 * translucent material, the theme draws no glass controls (`controls.material`), contrast is high or the host has no
 * materials.
 */
export function resolveControlMaterial(options: ResolveControlMaterialOptions): SurfaceRender | null {
  const {
    scope,
    bare,
    tone = "neutral",
    invalid = false,
    cornerRadius = 8,
    interactive = true,
    nested,
    allowShader = true,
  } = options;
  if (bare || nested || currentControls().material === "none") return null;
  const cover = options.cover === undefined ? undefined : clampCover(options.cover);
  const role = tone === "primary" || tone === "destructive";
  // What is written in or moved in is a hollow: it has its line and no light on it.
  const hollow = tone === "field" || tone === "track";
  const render = resolveSurface({
    layer: "float",
    material: "glass",
    scope,
    fill: controlFill(tone, cover),
    evenFill: !role,
    rim: !hollow,
    cornerRadius,
    // A field never scales on press.
    interactive: interactive && tone !== "field",
    elevation: false,
    nested,
    allowShader,
  });
  if (!render.translucent) return null;
  const states = interactive ? pointerStates(render, tone) : {};
  // `filled` puts the label in the color that goes with the role; the others have none.
  const filled = role ? render.filled : false;
  return { ...render, ...states, filled, style: { ...render.style, ...edgeLine(tone, invalid) } };
}

/** Tokens that fill a control without a material. */
export type QuietFillToken =
  | "card"
  | "field"
  | "muted"
  | "secondary"
  | "accent"
  | "accent-active"
  | "selection"
  | "primary-subtle"
  | "info-subtle"
  | "success-subtle"
  | "warning-subtle"
  | "destructive-subtle";

export type OwnFillOptions = {
  /** What the control is filled with now; none for a bare control or one in the color of its role. */
  fill?: QuietFillToken;
  /** Its fill changes under the pointer: `accent` on hover, `accent-active` when pressed. */
  interactive?: boolean;
  /** The theme's own style for it, whose backgrounds go before the tokens. */
  state?: ControlInteractionProps;
};

const FROSTED_FILL_BLUR = "blur(24px) saturate(140%)";

const STATUS_FILLS: ReadonlySet<QuietFillToken | undefined> = new Set([
  "primary-subtle",
  "info-subtle",
  "success-subtle",
  "warning-subtle",
  "destructive-subtle",
]);

/** What a control without glass is drawn for: the page in light, a card in dark. */
const pageColor = () => readColor(modeKey() === "dark" ? "card" : "background");

/** A translucent fill made denser, in the color it has over the page (light) or over a card (dark); else undefined. */
function denser(fill: string, alpha: number): string | undefined {
  const [top, layer] = [parseColor(fill), parseColor(pageColor())];
  if (!top || !layer || top.a <= 0 || top.a >= 1) return undefined;
  if (top.a >= alpha) return fill;
  return denserOver(top, layer, alpha);
}

/**
 * A control in the theme's own fill. An opaque fill stays as the theme wrote it. A translucent one is a veil for a
 * plain page, so it gets denser and blurs what lies behind: it looks the same on the page and its label reads over a
 * picture. `cover` sets that density for every fill, an opaque one too. `nested` keeps the veil, because the material
 * around it already blurs; only a status color turns gray as a veil there, so under a theme with glass controls it
 * keeps the density it has on glass.
 */
export function resolveOwnFill(
  options: OwnFillOptions & { nested?: boolean; cover?: number },
): ControlInteractionProps {
  const state = options.state ?? {};
  if (options.nested && !isContrastHigh() && currentControls().material === "glass" && STATUS_FILLS.has(options.fill)) {
    const color = setColorAlpha(overPaper(readColor(options.fill!)), options.cover ?? COLOR_ALPHA);
    return { ...state, style: { ...state.style, backgroundColor: color } };
  }
  if (options.nested || isContrastHigh() || platform.idiom === "terminal") return state;
  const blurs = supportsCssBlur({ os: platform.os, version: platform.version });
  const alpha = blurs ? clampCover(options.cover ?? COLOR_ALPHA) : 1;
  const dense = (fill: string): string | undefined => {
    if (options.cover === undefined) return denser(fill, alpha);
    return (parseColor(fill)?.a ?? 0) > 0 ? setColorAlpha(laidOver(fill, pageColor()), alpha) : undefined;
  };
  const frosted = (style: ViewStyle | undefined, name: QuietFillToken | undefined): string | undefined => {
    const own = style?.backgroundColor;
    const fill = typeof own === "string" ? own : name && readColor(name);
    return fill ? dense(fill) : undefined;
  };
  const out = { ...state };
  const rest = frosted(state.style, options.fill);
  if (rest)
    out.style = { ...state.style, backgroundColor: rest, ...(blurs ? { backdropFilter: FROSTED_FILL_BLUR } : {}) };
  if (options.interactive) {
    const over = frosted(state.hoverStyle, "accent") ?? (rest ? readColor("accent") : undefined);
    const pressed = frosted(state.activeStyle, "accent-active") ?? (rest ? readColor("accent-active") : undefined);
    if (over) out.hoverStyle = { ...state.hoverStyle, backgroundColor: over };
    if (pressed) out.activeStyle = { ...state.activeStyle, backgroundColor: pressed };
  }
  return out;
}
