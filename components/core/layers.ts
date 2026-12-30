// What a layer is made of besides its colors: the blur of what lies behind it, its light and its shadow. This is the one place
// that asks whether the host can blur and how much it may let through.

import { platform, type ViewStyle } from "nsh";

import type { AppearanceValue, Layer } from "../../theme";
import { formatOklch, mix, parseColor, toOklch } from "../../theme/color";
import type { SurfaceRadius } from "./classes";
import { cornerCurve, modeKey, readColor, readNumber } from "./faces";
import { currentLayers } from "./theme";

/** A layer over the whole surface that takes no presses. */
export const FULL_BLEED: ViewStyle = {
  position: "absolute",
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  pointerEvents: "none",
};

/** The major version of the system, on Android its API level, or 0 where it has none. */
export const osVersion = (): number => Number.parseInt(platform.version, 10) || 0;

/** Whether the host blurs with `backdropFilter`: all but Linux, Android before 12 and terminals. */
export function supportsCssBlur(): boolean {
  if (platform.idiom === "terminal") return false;
  if (platform.os === "android") return osVersion() >= 31;
  return platform.os === "ios" || platform.os === "macos" || platform.os === "windows" || platform.os === "web";
}

/** The corner radius in points that `surfaceCornerClass` draws. */
export function surfaceCornerRadius(radius: SurfaceRadius): number {
  if (radius === "none") return 0;
  return readNumber(radius === "control" ? "radius" : `radius-${radius}`);
}

/** What the theme gives a layer besides its colors, in the current appearance. */
export function layerPaint(layer: Layer): { filter?: string; shadow?: string } {
  const mode = modeKey();
  const pick = (value: AppearanceValue<string> | undefined) => (typeof value === "object" ? value[mode] : value);
  const { filter, shadow } = currentLayers()[layer];
  return {
    filter: supportsCssBlur() ? pick(filter) : undefined,
    shadow: pick(shadow),
  };
}

/** The solid color a translucent one makes on the page, for where nothing blurs what lies behind it. */
export function onPage(color: string): string {
  const veil = parseColor(color);
  const page = parseColor(readColor("background"));
  if (!veil || !page || veil.a >= 1) return color;
  return formatOklch(toOklch(mix({ ...veil, a: 1 }, page, veil.a, "srgb")));
}

/** How opaque what floats is at least on Windows, as NSH advises for popups there. */
const WINDOWS_FLOAT_ALPHA = 0.96;

/** The color the theme gives a layer, as the host can show it. */
function layerColor(layer: Layer): string {
  const color = readColor(`layer-${layer}-bg`);
  if (layer !== "float" || platform.os !== "windows") return color;
  const fill = parseColor(color);
  if (!fill || fill.a >= WINDOWS_FLOAT_ALPHA) return color;
  return formatOklch(toOklch({ ...fill, a: WINDOWS_FLOAT_ALPHA }));
}

/**
 * The color of a layer, and the blur under one that lets through what lies behind it: that of window chrome, on every
 * layer.
 */
function layerFill(layer: Layer): { color: string; filter?: string } {
  const color = layerColor(layer);
  const { filter } = layerPaint("chrome");
  const translucent = (parseColor(color)?.a ?? 1) < 1;
  return translucent && filter ? { color, filter } : { color: onPage(color) };
}

/**
 * The line around a dialog or around what floats. One whose edge is the light in its shadow has none: the light would
 * lie inside it.
 */
function layerLine(layer: "modal" | "float"): ViewStyle {
  const color = readColor(`layer-${layer}-border`);
  const lit = parseColor(color)?.a === 0 && layerPaint(layer).shadow?.includes("inset");
  const width = readNumber(layer === "modal" ? "stroke-control" : "stroke-hairline");
  return { borderWidth: lit ? 0 : width, borderColor: color };
}

/**
 * The two views behind the content of a `Panel`: `blur` takes in what lies behind, and `face` over it has the color,
 * the line and the shadow. A color on the panel itself would be blurred too, and a mask on it would cut off its shadow.
 * Docked it is window chrome, and free it is made as a popup is.
 */
export function paneSurface(radius: SurfaceRadius, floats: boolean): { blur?: ViewStyle; face: ViewStyle } {
  const layer = floats ? "float" : "chrome";
  const { color, filter } = layerFill(layer);
  const cornerRadius = surfaceCornerRadius(radius);
  const box: ViewStyle = {
    ...FULL_BLEED,
    borderRadius: cornerRadius,
    borderCurve: cornerCurve(cornerRadius),
  };
  return {
    blur: filter
      ? {
          ...box,
          overflow: "hidden",
          backdropFilter: filter,
          // iOS and macOS draw a gray system material for a blur without a mask, and exactly this blur with one.
          maskImage: "linear-gradient(oklch(0 0 0), oklch(0 0 0))",
        }
      : undefined,
    face: {
      ...box,
      backgroundColor: color,
      boxShadow: layerPaint(layer).shadow,
      ...(floats ? layerLine("float") : {}),
    },
  };
}

/**
 * The light and the shadow of a raised card, whose colors are classes. A line that the theme writes transparent takes
 * no room.
 */
export function cardSurface(): ViewStyle {
  const lineless = parseColor(readColor("layer-content-border"))?.a === 0;
  return {
    borderCurve: cornerCurve(),
    boxShadow: layerPaint("content").shadow,
    ...(lineless ? { borderWidth: 0 } : {}),
  };
}

/** The color, blur, line, light and shadow of an overlay. */
export function overlaySurface(layer: "modal" | "float"): ViewStyle {
  const { color, filter } = layerFill(layer);
  return {
    backgroundColor: color,
    ...(filter ? { backdropFilter: filter } : {}),
    ...layerLine(layer),
    borderCurve: cornerCurve(),
    boxShadow: layerPaint(layer).shadow,
  };
}
