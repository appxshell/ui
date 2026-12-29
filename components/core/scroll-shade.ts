// What a ScrollEdge draws over content that scrolls out under it. A theme that blurs behind its window chrome blurs here too,
// and one with solid chrome fades to the page's color, as every theme does where nothing blurs.

import { platform, type ScrollEdgeElement, type ViewRef, type ViewStyle } from "nsh";

import { readColor, scaleColorAlpha } from "./faces";
import { FULL_BLEED, layerPaint, osVersion } from "./layers";
import { isContrastHigh } from "./theme";

export type ScrollEdgeSide = "top" | "bottom";

/** The blur at the edge itself, in points. Each band further in has half of the one before. */
const BLUR = 20;
const BANDS = 3;
/** How much of the page's color lies over the blur, so that a label made for the page stays legible on any content. */
const VEIL = 0.75;
/** How far from the edge the page's color keeps its strength, under the controls, before it fades out. */
const HELD = "60%";

/** The props for iOS 26 and later, where the system draws the effect itself and shows it as content passes. */
export function nativeScrollEdge(
  scrollView: ViewRef | undefined,
  edge: ScrollEdgeSide,
): { ios: { scrollEdgeElement: ScrollEdgeElement } } | undefined {
  if (platform.os !== "ios" || osVersion() < 26 || !scrollView) return undefined;
  return { ios: { scrollEdgeElement: { scrollView, edge } } };
}

/** The views of the shade, back to front. */
export function scrollShade(edge: ScrollEdgeSide): readonly ViewStyle[] {
  const outward = `to ${edge}`;
  const inward = edge === "top" ? "to bottom" : "to top";
  const page = readColor("background");
  const fade = (color: string): ViewStyle => ({
    ...FULL_BLEED,
    backgroundImage: `linear-gradient(${inward}, ${color} 0%, ${color} ${HELD}, ${scaleColorAlpha(page, 0)} 100%)`,
  });
  if (isContrastHigh() || !layerPaint("chrome").filter) return [fade(page)];
  const bands = Array.from({ length: BANDS }, (_, band): ViewStyle => {
    const stop = (step: number) => `${Math.round((step / BANDS) * 100)}%`;
    return {
      ...FULL_BLEED,
      backdropFilter: `blur(${BLUR / 2 ** (BANDS - 1 - band)}px)`,
      maskImage: `linear-gradient(${outward}, oklch(0 0 0 / 0) ${stop(band)}, oklch(0 0 0) ${stop(band + 1)})`,
    };
  });
  return [...bands, fade(scaleColorAlpha(page, VEIL))];
}
