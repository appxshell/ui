// The accent as a picture. NSH gradients take only literal colors, no var() and no relative color, so the steps are
// written out from the accent's own hue and chroma. Each gradient lies on its middle color: the web's material shader
// reads what is behind it without background images, and the color is what it then bends and blurs.

import type { ViewStyle } from "nsh";

/** The light ink for words set straight on a picture. */
export const ON_FIELD = "oklch(0.98 0.003 106)";
export const ON_FIELD_MUTED = "oklch(0.9 0.006 106)";

/** An accent's picture, the same in light and dark so that one light ink reads on it. */
export type AccentPicture = {
  /** The ground: deep at the top and close to ink at the bottom. */
  readonly field: ViewStyle;
  /** The light standing in it, which the materials blur and bend. */
  readonly glow: ViewStyle;
};

/** Whether sRGB can show an OKLCH color as it is. */
function displayable(lightness: number, chroma: number, hue: number): boolean {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].every((channel) => channel >= 0 && channel <= 1);
}

/** The most chroma up to `wanted` that keeps the hue. Clipped instead, a deep orange turns red. */
function chromaWithin(lightness: number, wanted: number, hue: number): number {
  let chroma = wanted;
  while (chroma > 0 && !displayable(lightness, chroma, hue)) chroma -= 0.002;
  return Math.max(0, chroma);
}

export function accentPicture(accent: string): AccentPicture {
  const parts = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(accent);
  if (!parts) throw new Error(`An accent is written as oklch(L C H), got ${accent}`);
  const chroma = Number(parts[2]);
  const hue = Number(parts[3]);
  const color = (lightness: number, share: number) =>
    `oklch(${lightness} ${chromaWithin(lightness, chroma * share, hue).toFixed(4)} ${hue})`;
  return {
    field: {
      backgroundColor: color(0.4, 1),
      backgroundImage: `linear-gradient(165deg, ${color(0.5, 1)} 0%, ${color(0.4, 1)} 55%, ${color(0.24, 0.6)} 100%)`,
    },
    glow: {
      backgroundColor: color(0.7, 0.85),
      backgroundImage: `radial-gradient(circle at 50% 30%, ${color(0.86, 0.6)} 0%, ${color(0.6, 1)} 70%)`,
    },
  };
}
