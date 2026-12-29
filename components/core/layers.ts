// What a layer is made of besides its colors: the blur of what lies behind it, its light and its shadow. This is the one place
// that asks whether the host can blur.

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

/** The major version of the system, or 0 where it has none. */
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

/**
 * The two views behind the content of a `Panel`: `blur` takes in what lies behind, and `face` over it has the color,
 * the line and the shadow. A color on the panel itself would be blurred too, and a mask on it would cut off its
 * shadow.
 */
export function chromeSurface(radius: SurfaceRadius, floats: boolean): { blur?: ViewStyle; face: ViewStyle } {
  const { filter, shadow } = layerPaint("chrome");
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
      backgroundColor: filter ? readColor("layer-chrome-bg") : onPage(readColor("layer-chrome-bg")),
      boxShadow: floats ? layerPaint("float").shadow : shadow,
    },
  };
}

/**
 * The light and the shadow of a card or an overlay, whose colors are classes. A card's line that the theme writes
 * transparent takes no room, because the light in the shadow would lie inside it. That of an overlay keeps its room,
 * which lines up its rows with the control that opens it.
 */
export function layerSurface(layer: "content" | "modal" | "float"): ViewStyle {
  const lineless = layer === "content" && parseColor(readColor(`layer-${layer}-border`))?.a === 0;
  return { borderCurve: cornerCurve(), boxShadow: layerPaint(layer).shadow, ...(lineless ? { borderWidth: 0 } : {}) };
}
