// The material of a surface: `planSurface()` settles what it is, and the file of its backend draws it.

import { platform, type ViewStyle } from "nsh";

import type { Material } from "../../theme";
import { modeKey, readPx } from "./faces";
import { drawCss } from "./material-css";
import { drawNative } from "./material-native";
import { layerPaint, planSurface, type ResolveSurfaceOptions, type SurfaceRender } from "./material-plan";
import { materialSettings, type ScopedMaterial } from "./material-scope";
import { drawShader } from "./material-shader";
import { currentLayers, isContrastHigh, windowBackdrop } from "./theme";

/**
 * Resolves how a `Panel`, `Card` or built-in overlay on `layer` paints its backdrop, sheen, corner curve and shadow on
 * the current host, mapping a named `MaterialPreset` across Native, WGSL shader, CSS blur, or solid fallback.
 */
export function resolveSurface(options: ResolveSurfaceOptions): SurfaceRender {
  const plan = planSurface(options);
  if (plan.path === "solid") return { translucent: false, material: "none", path: "solid", style: plan.baseStyle };
  if (plan.path === "native") return drawNative(plan);
  return plan.path === "shader" ? drawShader(plan) : drawCss(plan);
}

/** Resolves a radius preset to its numeric corner radius in points for WGSL SDF alignment. */
export function surfaceCornerRadius(radius: "none" | "control" | "container" | "modal"): number {
  if (radius === "none") return 0;
  if (radius === "control") return readPx("radius", 8);
  if (radius === "modal") return readPx("radius-modal", 16);
  return readPx("radius-container", 12);
}

/**
 * The theme's material of window chrome and its color: the material of its sidebars at the left and right edge, else
 * that of its bars, which a free `Panel` shares although it floats.
 */
export function chromePaint(edge?: "top" | "bottom" | "left" | "right"): { material: Material; tint?: string } {
  const mode = modeKey();
  const { material, tint } = layerPaint("chrome", mode);
  const side = edge === "left" || edge === "right";
  return { material: side ? currentLayers().chrome.sideMaterial[mode] : material, tint };
}

/**
 * What a `Panel` right on the window draws: nothing, so that the window's backdrop shows. Null where there is none, or
 * where the scope around it draws its materials in WGSL or CSS.
 */
export function windowSurface(scope: ScopedMaterial): SurfaceRender | null {
  const { backend } = materialSettings(scope);
  if (windowBackdrop() === "none" || backend === "shader" || backend === "css") return null;
  return { translucent: true, material: "none", path: "native", style: { minWidth: 0 } };
}

/**
 * Returns Apple-style Vibrancy `mixBlendMode` (`"plus-darker"` in light mode, `"plus-lighter"` in dark mode) for
 * secondary chrome (`Separator`, muted `Text`) resting inside an active translucent surface. Skipped on terminals, high
 * contrast, and Windows (where `mixBlendMode` ancestors suppress `windows.backdrop: blur`).
 */
export function vibrancyBlendStyle(insideTranslucent: boolean): ViewStyle | undefined {
  if (!insideTranslucent || isContrastHigh() || platform.idiom === "terminal" || platform.os === "windows") {
    return undefined;
  }
  return { mixBlendMode: modeKey() === "dark" ? "plus-lighter" : "plus-darker" };
}
