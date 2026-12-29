// A planned surface drawn by the system: Liquid Glass, or the system material behind a view.

import { platform, type ViewStyle } from "nsh";

import { glassVeil, type Material, resolvePlatformBackdrop, supportsNativeGlass } from "../../theme";
import { readColor, scaleColorAlpha } from "./faces";
import { fillPaint, joinLayers, pressHighlight, surfaceFilter } from "./material-css";
import { type SurfacePlan, type SurfaceRender, veilTint } from "./material-plan";
import { glassSwell, springMotion } from "./motion";
import { currentControls } from "./theme";

/** Multi-layer optical sheen read from theme data (`controls.glassSheen`). */
function materialSheen(dark: boolean, preset: Material): string | undefined {
  const sheen = currentControls().glassSheen;
  return (preset === "glass-clear" ? sheen?.clear : sheen?.regular)?.[dark ? "dark" : "light"];
}

/** A color of the material's own, thinned and thickened with the glass. */
const veiled = (color: string, plan: SurfacePlan) => scaleColorAlpha(color, glassVeil(plan.intensity));

/** Liquid Glass. A derived face without a system material is that glass under a tint. */
function liquidGlass(plan: SurfacePlan): SurfaceRender {
  const { spec, fill, wash, face, singleView, interactive } = plan;
  const variant = spec.nativeGlass === "clear" ? "clear" : "regular";
  // Never emit `macos.backdrop` alongside `glassEffect`: on macOS an explicit backdrop overrides glassEffect.
  return {
    translucent: true,
    material: plan.preset,
    filled: fill !== undefined,
    path: "native",
    style: {
      ...plan.baseStyle,
      glassEffect: interactive ? `${variant} interactive` : variant,
      // Glass without a tint of its own takes `undefined`, never a transparent color, so that the system's default is
      // restored. A control's fill is painted over it: the system's tint turns gray in a window without focus.
      glassTintColor: fill !== undefined || wash || !face ? undefined : veiled(face.nativeTint, plan),
      ...(singleView ? { borderWidth: 0 } : {}),
      ...(wash ? { backgroundColor: wash } : fill === undefined ? {} : fillPaint(fill)),
      backdropFilter: surfaceFilter(plan),
    },
  };
}

/** The color ui lays over a system material, before that of the caller. */
function backdropColor(plan: SurfacePlan): ViewStyle {
  if (plan.macosFill) return { backgroundColor: veiled(plan.macosFill.fill, plan) };
  // Windows blurs behind a popup as its flyouts' Acrylic does and leaves the color to the popup's own background.
  if (platform.os === "windows") return { backgroundColor: plan.faceFill ?? veilTint(plan) };
  if (platform.os !== "ios") return {};
  // A hint of color, so that UIBlurEffect takes the light or dark variant of the app instead of the system's.
  const hint =
    plan.systemMaterial || plan.preset === "glass-clear"
      ? scaleColorAlpha(readColor("glass-tint"), 0.06)
      : scaleColorAlpha(veilTint(plan), 0.14);
  return { backgroundColor: hint };
}

/** `macos.backdrop` (NSVisualEffectView), `ios.backdropMaterial` (UIBlurEffect) or the blur of a Windows popup. */
function systemBackdrop(plan: SurfacePlan): SurfaceRender {
  const { spec, fill, wash, macosFill, dark, dropShadow, interactive } = plan;
  // A single view has the edge line of its look. A rim right inside it would read as a second edge.
  const sheen = plan.singleView || !plan.rim ? undefined : materialSheen(dark, plan.preset);
  const shadow = joinLayers(sheen, dropShadow);
  const filled = fill === undefined ? undefined : fillPaint(fill);
  const press = pressHighlight(dark);
  return {
    translucent: true,
    material: plan.preset,
    filled: filled !== undefined,
    path: "native",
    hostProps: resolvePlatformBackdrop(
      platform.os,
      spec,
      plan.host,
      plan.slot,
      macosFill ? { macos: macosFill.material } : plan.systemMaterial,
    ),
    style: {
      ...plan.baseStyle,
      ...(interactive ? springMotion("snappy", "transform") : {}),
      ...(shadow ? { boxShadow: shadow } : {}),
      ...(platform.os === "ios" ? { backdropFilter: `blur(${spec.iosBlurRadius}px)` } : {}),
      ...backdropColor(plan),
      ...(wash ? { backgroundColor: wash } : filled),
    },
    activeStyle: interactive
      ? {
          ...glassSwell(),
          backgroundImage: filled ? `${press.glow}, ${filled.backgroundImage}` : press.glow,
          boxShadow: joinLayers(press.rim, sheen, dropShadow),
        }
      : undefined,
  };
}

export function drawNative(plan: SurfacePlan): SurfaceRender {
  const glass =
    !plan.systemMaterial &&
    !plan.macosFill &&
    plan.spec.nativeGlass !== "none" &&
    supportsNativeGlass({ os: platform.os, version: platform.version });
  return glass ? liquidGlass(plan) : systemBackdrop(plan);
}
