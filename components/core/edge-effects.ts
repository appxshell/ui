// What happens to content at an edge it scrolls under: `ProgressiveBlur` and the fade of a strip.

import { platform, type ScrollEdgeElement, type ViewRef, type ViewStyle } from "nsh";

import {
  type EdgeFadeOptions,
  type ProgressiveBlurEdge,
  resolveEdgeFadeMask,
  resolveProgressiveBlurLayers,
  supportsCssBlur,
} from "../../theme";
import { TOWARD_EDGE } from "../../theme/edge-mask";
import { modeKey, readColor, scaleColorAlpha } from "./faces";
import { FULL_BLEED } from "./material-css";
import { isContrastHigh } from "./theme";

type ResolveProgressiveBlurOptions = {
  edge?: ProgressiveBlurEdge;
  radius?: number;
  scrollView?: ViewRef;
  scrim?: boolean;
};

type ProgressiveBlurHostProps = {
  ios?: { scrollEdgeElement?: ScrollEdgeElement };
};

type ProgressiveBlurBand = {
  readonly id: string;
  readonly style: ViewStyle;
};

type ProgressiveBlurRender = {
  layers: readonly ProgressiveBlurBand[];
  scrimStyle?: ViewStyle;
  hostProps?: ProgressiveBlurHostProps;
};

/**
 * Resolves a NSH progressive blur stack (`docs/styling/#progressive-blur`):
 *
 * - On iOS 26+ when `scrollView` is provided for `"top"` / `"bottom"`, delegates to native `ios.scrollEdgeElement`.
 * - On platforms supporting `backdropFilter` (iOS, macOS, Android 12+, Windows, Web), returns 5 doubling-radius
 *   `backdropFilter` + OKLCH `maskImage` bands plus an optional subtle theme-tinted scrim gradient.
 * - On Linux, GPUI, terminals, or with high contrast, degrades cleanly to an opaque-edge OKLCH theme scrim so foreground
 *   labels stay legible.
 */
export function resolveProgressiveBlur(options: ResolveProgressiveBlurOptions = {}): ProgressiveBlurRender {
  const edge = options.edge ?? "top";
  const radius = options.radius ?? 20;
  const wantScrim = options.scrim ?? true;
  const dir = TOWARD_EDGE[edge];
  // The page's own veil may be translucent, and a scrim has to hide what scrolls under it.
  const baseBg = readColor("background");
  const mode = modeKey();
  const dark = mode === "dark";

  if (platform.idiom === "terminal" || isContrastHigh()) {
    return {
      layers: [],
      scrimStyle: {
        ...FULL_BLEED,
        backgroundImage: `linear-gradient(${dir}, ${scaleColorAlpha(baseBg, 0)} 0%, ${baseBg} 85%)`,
      },
    };
  }

  const iosMajor = Number.parseInt(platform.version, 10) || 0;
  if (platform.os === "ios" && iosMajor >= 26 && options.scrollView && (edge === "top" || edge === "bottom")) {
    return {
      layers: [],
      hostProps: { ios: { scrollEdgeElement: { scrollView: options.scrollView, edge } } },
    };
  }

  const canBlur = supportsCssBlur({ os: platform.os, version: platform.version });
  if (!canBlur) {
    return {
      layers: [],
      scrimStyle: {
        ...FULL_BLEED,
        backgroundImage: `linear-gradient(${dir}, ${scaleColorAlpha(baseBg, 0)} 0%, ${scaleColorAlpha(baseBg, 0.88)} 92%)`,
      },
    };
  }

  const layers: ProgressiveBlurBand[] = resolveProgressiveBlurLayers(edge, radius).map((band) => ({
    id: band.id,
    style: {
      ...FULL_BLEED,
      backdropFilter: band.backdropFilter,
      maskImage: band.maskImage,
    },
  }));

  const scrimStyle: ViewStyle | undefined = wantScrim
    ? {
        ...FULL_BLEED,
        backgroundImage: `linear-gradient(${dir}, ${scaleColorAlpha(baseBg, 0)} 0%, ${scaleColorAlpha(baseBg, dark ? 0.56 : 0.48)} 100%)`,
      }
    : undefined;

  return { layers, scrimStyle };
}

/**
 * Returns a `ViewStyle` carrying an OKLCH linear-gradient `maskImage` that smoothly fades overflowing content at its
 * edges (for horizontal tab/chip strips, breadcrumbs, or scrollable panes). Safe no-op on terminals and GPUI.
 */
export function edgeFadeMask(options?: EdgeFadeOptions): ViewStyle {
  if (platform.idiom === "terminal") return {};
  return { maskImage: resolveEdgeFadeMask(options) };
}
