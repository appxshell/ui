// A planned surface drawn in CSS: `backdropFilter`, the fill over it, its sheen and its rim. It never attaches
// `macos.backdrop` or `ios.backdropMaterial`, so NSH runs that exact blur instead of a system material.

import { platform, type ViewStyle } from "nsh";

import { type CssMaterialStyle, resolveCssMaterialStyle, resolveGlassTransfer } from "../../theme";
import { parseColor } from "../../theme/color";
import { cssGlassFace } from "../../theme/material-css";
import { captured, materialIntensityFactor, round3, seeThrough } from "../../theme/material-optics";
import { cornerCurve, denserOver, filledEdgeOpacity, scaleColorAlpha } from "./faces";
import type { SurfacePlan, SurfaceRender } from "./material-plan";
import { glassSwell, springMotion } from "./motion";

/** A layer over the whole surface that takes no presses. */
export const FULL_BLEED: ViewStyle = {
  position: "absolute",
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  pointerEvents: "none",
};

/** Comma-joined `boxShadow` or `backgroundImage` layers, the front one first; undefined without any. */
export const joinLayers = (...layers: (string | undefined)[]): string | undefined =>
  layers.filter(Boolean).join(", ") || undefined;

/** The fill of a control where no shader draws it: solid in the middle, thinning toward the long edges as WGSL does. */
export function fillPaint(color: string): { backgroundColor: string; backgroundImage: string } {
  const [edge, near] = [scaleColorAlpha(color, 0), scaleColorAlpha(color, 0.75)];
  return {
    backgroundColor: scaleColorAlpha(color, filledEdgeOpacity()),
    backgroundImage: `linear-gradient(to bottom, ${edge} 0%, ${near} 9%, ${color} 20%, ${color} 80%, ${near} 91%, ${edge} 100%)`,
  };
}

/** What lights up on glass under a press, as the glow of the shader does. */
export const pressHighlight = (dark: boolean): { glow: string; rim: string } =>
  dark
    ? {
        glow: "radial-gradient(circle at 50% 50%, oklch(1 0 0 / 0.18), oklch(1 0 0 / 0.05) 58%, oklch(1 0 0 / 0))",
        rim: "inset 0 0 0 1px oklch(1 0 0 / 0.22)",
      }
    : {
        glow: "radial-gradient(circle at 50% 50%, oklch(1 0 0 / 0.28), oklch(1 0 0 / 0.08) 58%, oklch(1 0 0 / 0))",
        rim: "inset 0 0 0 1px oklch(1 0 0 / 0.38)",
      };

function cssMaterial({ spec, preset, dark, intensity }: SurfacePlan): CssMaterialStyle {
  return resolveCssMaterialStyle(
    platform.os,
    spec,
    dark,
    intensity,
    resolveGlassTransfer(preset, dark, intensity).dense,
  );
}

/** The `backdropFilter` of the material. */
export const surfaceFilter = (plan: SurfacePlan): string => cssMaterial(plan).backdropFilter;

/** `color` as it looks in WGSL, which paints it over a glass face that turns solid above 50% (decision 0017). */
function overDenseGlass(color: string, { dark, intensity }: SurfacePlan): string {
  const top = parseColor(color);
  if (materialIntensityFactor(intensity) <= 0.5 || !top || top.a >= 1) return color;
  const share = 1 - seeThrough(1, intensity);
  const face = { ...parseColor(`oklch(${cssGlassFace(dark, intensity).l} 0 0)`)!, a: 1 };
  return denserOver(top, face, top.a + share * (1 - top.a));
}

/** The groove of a track: the fill over a blur, with no sheen, rim or press of its own. */
export function drawGroove(plan: SurfacePlan): SurfaceRender {
  const { spec, fill, dark } = plan;
  return {
    translucent: true,
    material: plan.preset,
    path: plan.path,
    style: {
      ...plan.baseStyle,
      ...(fill ? { backgroundColor: overDenseGlass(fill, plan) } : {}),
      backdropFilter: `blur(${spec.blur}px) saturate(${dark ? spec.darkSat : spec.lightSat})`,
    },
  };
}

/** How far along the intensity `glass-clear` is, in the curves its CSS face is fitted with. */
function clearCurve({ intensity }: SurfacePlan) {
  const t = materialIntensityFactor(intensity);
  return {
    t,
    ease: t ** 1.8,
    /** `1` at 50%, `0` at both ends. */
    mid: 4 * t * (1 - t),
    /** `1` at 0%, `0` from 50% up. */
    airy: Math.max(0, 1 - 2 * t),
    /** `0` up to 50%, `1` at 100%. */
    toDense: Math.max(0, 2 * t - 1),
  };
}

/** Windows draws no `plus-lighter` over a blur. */
const canAddLight = () => platform.os !== "windows";

/**
 * Opacity of the white `plus-lighter` film on `glass-clear`: light it adds as the emission of the shader does, so that
 * the colors behind stay luminous instead of graying under white. A fill goes without: the film would wash it out.
 */
function addedLight(plan: SurfacePlan): number {
  const { spec, dark, fill, wash } = plan;
  if (!canAddLight() || spec.dim < 0.95 || spec.nativeGlass !== "clear" || fill !== undefined) return 0;
  if (dark) return wash === undefined ? 0.11 : 0;
  const { ease, mid, airy } = clearCurve(plan);
  return round3(0.03 + 0.06 * ease + 0.035 * mid + 0.08 * airy);
}

/** The veil of `glass-clear`, for what the film does not light up. */
function clearFace(plan: SurfacePlan): string | undefined {
  const { t, ease, mid, airy, toDense } = clearCurve(plan);
  const film = addedLight(plan) > 0;
  if (plan.dark)
    return film ? `oklch(${captured(t, 1, 1, 0.36)} 0 0 / ${captured(t, 0.015, 0.015, 0.15)})` : "oklch(1 0 0 / 0.15)";
  // Toward 0% the film also takes over this veil, which would gray the clear face.
  const alpha = round3(0.16 * (1 - ease) - 0.054 * mid - (film ? 0.16 * airy : 0) + 0.1 * toDense);
  return alpha > 0 ? `oklch(1 0 0 / ${alpha})` : undefined;
}

/**
 * The color over the blur: the caller's, else the material's own. Those are neutral grays, so that all color comes from
 * the backdrop.
 */
export function faceColor(plan: SurfacePlan): string | undefined {
  const { fill, wash, spec, dark, intensity, faceFill } = plan;
  const own = fill === undefined ? wash : scaleColorAlpha(fill, filledEdgeOpacity());
  if (own) return overDenseGlass(own, plan);
  if (spec.nativeGlass === "clear") return clearFace(plan);
  const glass = cssGlassFace(dark, intensity);
  return faceFill ?? `oklch(${glass.l} 0 0 / ${glass.a})`;
}

export function drawCss(plan: SurfacePlan): SurfaceRender {
  const { spec, fill, rim, singleView, interactive, cornerRadius, dark } = plan;
  const css = cssMaterial(plan);
  const filled = fill === undefined ? undefined : fillPaint(fill);
  const color = faceColor(plan);
  const film = addedLight(plan);
  const corner: ViewStyle = {
    ...(cornerRadius > 0 ? { borderRadius: cornerRadius } : {}),
    borderCurve: cornerCurve(cornerRadius),
  };
  // A mask on the host view would lose its corners, so the masked blur gets a clipped view of its own.
  const masked = !singleView && Boolean(css.maskImage);
  const addsLight = !singleView && canAddLight() && ((rim && spec.rimShine >= 0.4) || film > 0);
  // The sheen and rim go above that view, which would hide the bright edge of the glass.
  const sheen: ViewStyle | undefined =
    addsLight || (rim && masked)
      ? {
          ...FULL_BLEED,
          ...corner,
          ...(film > 0 ? { backgroundColor: `oklch(1 0 0 / ${film})` } : {}),
          ...(rim ? { backgroundImage: css.backgroundImage } : {}),
          ...(rim && masked ? { boxShadow: css.rimShadow } : {}),
          ...(addsLight ? { mixBlendMode: "plus-lighter" } : {}),
        }
      : undefined;
  const elevation = plan.elevation ? (plan.dropShadow ?? css.outerShadow) : undefined;
  const hostImages = joinLayers(sheen || !rim ? undefined : css.backgroundImage, filled?.backgroundImage);
  const press = pressHighlight(dark);
  return {
    translucent: true,
    material: plan.preset,
    filled: filled !== undefined,
    path: "css",
    style: {
      ...plan.baseStyle,
      ...(interactive ? springMotion("snappy", "transform") : {}),
      boxShadow: joinLayers(singleView || masked || !rim ? undefined : css.rimShadow, elevation),
      ...(color ? { backgroundColor: color } : {}),
      ...(hostImages ? { backgroundImage: hostImages } : {}),
      ...(masked ? {} : { backdropFilter: css.backdropFilter }),
    },
    activeStyle: interactive
      ? {
          ...glassSwell(),
          backgroundImage: joinLayers(press.glow, css.backgroundImage, filled?.backgroundImage),
          boxShadow: joinLayers(press.rim, masked ? undefined : css.rimShadow, elevation),
        }
      : undefined,
    cssBackdropClipStyle: masked ? { ...FULL_BLEED, overflow: "hidden", ...corner } : undefined,
    cssBackdropStyle: masked
      ? { ...FULL_BLEED, backdropFilter: css.backdropFilter, maskImage: css.maskImage }
      : undefined,
    cssBackdropCoreStyle: css.coreFilter
      ? { ...FULL_BLEED, backdropFilter: css.coreFilter, maskImage: css.coreMaskImage }
      : undefined,
    cssSheenOverlayStyle: sheen,
  };
}
