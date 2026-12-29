// How the intensity moves a material: its blur, its veil and the light its face lets through. Pure numbers, which every
// backend reads.

import {
  type BaseMaterial,
  DERIVED_MATERIAL_RECIPES,
  type GlassTransferModel,
  IOS_BLUR_FULL_RADIUS,
  type IosBackdropMaterial,
  isBaseMaterial,
  MATERIAL_INTENSITY_FACTOR,
  type MaterialIntensityValue,
  type MaterialPreset,
  type MaterialSpec,
} from "./material";

export const round3 = (n: number) => Math.round(n * 1000) / 1000;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Resolves a `MaterialIntensityValue` tier or normalized numeric value (`0..1`) into a clamped `0..1` optical position. */
export function materialIntensityFactor(intensity: MaterialIntensityValue | undefined): number {
  if (intensity === undefined) return MATERIAL_INTENSITY_FACTOR.regular;
  if (typeof intensity === "number") {
    return Number.isFinite(intensity) ? round3(Math.min(1, Math.max(0, intensity))) : MATERIAL_INTENSITY_FACTOR.regular;
  }
  return MATERIAL_INTENSITY_FACTOR[intensity];
}

/** Value at intensity `t` on the straight track through its values at 0%, 50% and 100%. */
export const captured = (t: number, at0: number, at50: number, at100: number) =>
  round3(t <= 0.5 ? lerp(at0, at50, t / 0.5) : lerp(at50, at100, (t - 0.5) / 0.5));

/**
 * Apple-measured dual-exponential blur curve for Liquid Glass along the system slider `t ∈ [0, 1]`:
 *
 * - `clear`: `1.35 * exp(1.11 * min(t, 0.5) + 3.732 * max(t - 0.5, 0))` → `1.35 / 2.35 / 15.20 pt`
 * - `regular`: `2.4 * exp(2.14089 * min(t, 0.5) + 1.96608 * max(t - 0.5, 0))` → `2.4 / 7.00 / 18.71 pt`
 */
export function liquidGlassBlur(kind: "clear" | "regular", t: number): number {
  const s = Math.min(1, Math.max(0, t));
  if (kind === "clear") {
    return round3(1.35 * Math.exp(1.11 * Math.min(s, 0.5) + 3.732 * Math.max(s - 0.5, 0)));
  }
  return round3(2.4 * Math.exp(2.14089 * Math.min(s, 0.5) + 1.96608 * Math.max(s - 0.5, 0)));
}

/**
 * What still shows through at 100% intensity on `glass`, relative to 50%. The slider ends in a face that is nearly
 * solid and keeps a trace of color (decision 0017): a choice, because native glass stops at about two thirds.
 */
const DENSE_REMAINDER = 0.2;

/** Transmittance of light `glass-clear` along the intensity. */
const clearTransmittance = (t: number) => captured(t, 0.924, 0.875, 0.75);

/**
 * Opacity of a derived material relative to its recipe, which stands on `glass` at 50%: `0.783` at 0%, `1` at 50% and
 * `1.096` at 100%. Every derived material scales by it in both appearances, which keeps its color and its place among
 * the others. The light captures set the pace alone: the dark ones get darker toward 100% instead of denser. The tints
 * and fills over a system material follow it throughout; WGSL and CSS leave it above 50% (`seeThrough()`).
 */
export function glassVeil(intensity: MaterialIntensityValue | undefined): number {
  return (1 - captured(materialIntensityFactor(intensity), 0.385, 0.215, 0.14)) / (1 - 0.215);
}

/**
 * Share of the backdrop that WGSL and CSS let through a derived material, from the `share` of its recipe. It follows
 * `glassVeil()` up to 50% and falls evenly to a fifth of the recipe's at 100% (decision 0017), so each material keeps
 * its place among the others and none turns fully opaque.
 */
export function seeThrough(share: number, intensity: MaterialIntensityValue | undefined): number {
  const t = materialIntensityFactor(intensity);
  if (t > 0.5) return share * lerp(1, DENSE_REMAINDER, (t - 0.5) / 0.5);
  return Math.max(0, 1 - (1 - share) * glassVeil(t));
}

/** Share of the backdrop a derived material shows unblurred: most of it at 0%, none from 50% up. */
export const derivedCoreWeight = (intensity: MaterialIntensityValue | undefined) =>
  round3(0.8 * Math.max(0, 1 - 2 * materialIntensityFactor(intensity)));

/** Blur kernel of the WGSL material: `sharpWeight` of a sharp Gaussian over a wide one; sigmas in points. */
export type BlurKernel = { readonly sharpSigma: number; readonly sharpWeight: number; readonly wideSigma: number };

/**
 * Resolves a WGSL blur radius into its kernel, fitted on native macOS captures at 0%, 50% and 100%. At 50% `glass` /
 * `glass-clear` are a sharp core plus a wide diffuse layer (about 15 pt on `glass`, so vivid shapes tint the whole face
 * around them). Toward `0` the core of `glass` takes over (86%) and the diffuse layer keeps its reach, while
 * `glass-clear` eases into a single Gaussian. At `1` both are one wide Gaussian (about 12.5 pt and 13.7 pt). Derived
 * materials are a single Gaussian from 50% up, and gain a sharp core toward `0`.
 */
export function resolveBlurKernel(
  preset: MaterialPreset,
  blur: number,
  intensity?: MaterialIntensityValue,
): BlurKernel {
  const u = Math.min(1, Math.max(0, (blur - 3.5) / 6.5));
  const single = blur * lerp(0.48, 0.72, u * u * (3 - 2 * u));
  if (!isBaseMaterial(preset)) {
    return { sharpSigma: 0.26, sharpWeight: derivedCoreWeight(intensity), wideSigma: round3(single) };
  }
  const t = materialIntensityFactor(intensity);
  const mid = 4 * t * (1 - t);
  const clear = preset === "glass-clear";
  if (!clear && t <= 0.5) {
    // Native `glass` keeps its two layers down to 0%: the core only gets clearer and carries more weight.
    const reach = t / 0.5;
    return {
      sharpSigma: round3(lerp(0.26, 0.4, reach)),
      sharpWeight: round3(lerp(0.86, 0.27, reach)),
      wideSigma: round3(blur * 2.2 + lerp(9.72, 0, reach)),
    };
  }
  if (t > 0.5) {
    // Up to 100% the core fades out and leaves one wide Gaussian.
    const rise = (t - 0.5) / 0.5;
    return {
      sharpSigma: 0.4,
      sharpWeight: round3(lerp(clear ? 0.4 : 0.27, 0, rise)),
      wideSigma: round3(blur * (clear ? lerp(1.02, 0.9, rise) : lerp(2.2, 0.67, rise))),
    };
  }
  return { sharpSigma: 0.4, sharpWeight: round3(0.4 * mid), wideSigma: round3(lerp(single, blur * 1.02, mid)) };
}

/** Weight of the diagonal glint: native corners lose it toward 100%. */
const glassGlintDirection = (t: number) => captured(t, 1, 1, 0.2);

/**
 * Computes the Apple iOS/macOS 26/27 luminance/chroma face-transfer model and specular glint target. The base materials
 * run through their native captures along `intensity`; a derived material takes the face of its recipe and scales what
 * shows through with `seeThrough()`.
 */
export function resolveGlassTransfer(
  preset: MaterialPreset,
  dark: boolean,
  intensity?: MaterialIntensityValue,
): GlassTransferModel {
  const s = materialIntensityFactor(intensity);
  if (!isBaseMaterial(preset)) {
    const face = DERIVED_MATERIAL_RECIPES[preset].face[dark ? "dark" : "light"].transfer;
    const opacity = 1 - seeThrough(face.transmittance, intensity);
    const share = opacity / (1 - face.transmittance);
    const [r, g, b] = face.emissionRgb;
    return {
      ...face,
      emissionRgb: [round3(r * share), round3(g * share), round3(b * share)],
      transmittance: round3(1 - opacity),
      // The midtone bend thins with the face, so every tone moves toward the backdrop by one share and none overtakes.
      lumaLift: opacity < 1 ? round3((face.lumaLift * face.transmittance * share) / (1 - opacity)) : 0,
      chromaGain: round3(seeThrough(face.chromaGain, intensity)),
      glintDirection: glassGlintDirection(s),
    };
  }

  if (preset === "glass-clear") {
    // Fitted on native captures: a thin even emission over a nearly untouched backdrop. Light glass mutes the backdrop
    // slightly toward 50% and restrains its glint, so edges stay colorful instead of blowing out to solid white.
    const em = dark ? captured(s, 0.14, 0.126, 0.163) : captured(s, 0.148, 0.188, 0.305);
    return {
      emissionRgb: [em, em, em],
      transmittance: dark ? captured(s, 0.944, 0.954, 0.845) : clearTransmittance(s),
      lumaLift: 0,
      chromaGain: dark ? captured(s, 1.057, 1.057, 1.015) : captured(s, 1.027, 0.949, 0.72),
      dense: 0,
      fold: captured(s, 0.93, 1, 1),
      glintDirection: glassGlintDirection(s),
      glintLuminance: dark ? captured(s, 2.34, 2.34, 3) : 1.75,
      glintFaceGain: dark ? 3.58 : 1.15,
      glintVibrancy: 0.78,
      contourStrength: dark ? 0.37 : 0.22,
      contourDirectionality: 1,
      bevelShadowStrength: 0,
    };
  }

  // `glass` is fitted on native captures at 0% and 50%. From there its face turns nearly solid at 100%, in the tone of
  // the native capture but denser (decision 0017). Emission is strictly neutral in both appearances: hue
  // comes only from the transmitted backdrop and the shader's wide ambient color bleed.
  if (dark) {
    // A dense face that mutes backdrop luminance but keeps its chroma.
    const em = captured(s, 0.222, 0.238, 0.165);
    return {
      emissionRgb: [em, em, em],
      transmittance: captured(s, 0.44, 0.36, 0.36 * DENSE_REMAINDER),
      lumaLift: captured(s, -0.12, 0, 0),
      chromaGain: captured(s, 0.55, 0.85, 0.85 * DENSE_REMAINDER),
      dense: 1,
      fold: 1,
      glintDirection: glassGlintDirection(s),
      glintLuminance: 1.5,
      glintFaceGain: 0,
      glintVibrancy: 1.15,
      contourStrength: round3(0.42 * (1 + 0.35 * s)),
      contourDirectionality: 0.88,
      bevelShadowStrength: 0.025,
    };
  }

  // A dense pearl veil (about 235/255 over light gray at 50%) that mutes backdrop luminance and keeps more of its
  // chroma, so shapes read as tints rather than showing through.
  const em = captured(s, 0.566, 0.77, 0.93);
  return {
    emissionRgb: [em, em, em],
    transmittance: captured(s, 0.385, 0.215, 0.215 * DENSE_REMAINDER),
    lumaLift: captured(s, 1.02, -0.4, 0),
    chromaGain: captured(s, 0.5, 0.55, 0.55 * DENSE_REMAINDER),
    dense: 1,
    fold: 1,
    glintDirection: glassGlintDirection(s),
    glintLuminance: 1.6,
    glintFaceGain: 0,
    glintVibrancy: 2.85,
    // The measured edge is a bright hairline with no dark contour.
    contourStrength: 0,
    contourDirectionality: 0.48,
    bevelShadowStrength: 0.062,
  };
}

/** `refract` multiplier of each base material at 0% and 100% intensity; both ease to `1` at 50%. */
const REFRACT_RANGE: Record<BaseMaterial, { readonly airy: number; readonly dense: number }> = {
  "glass-clear": { airy: 1.11, dense: 0.2 },
  glass: { airy: 1.07, dense: 0.2 },
};

/**
 * Moves a material along the normalized `0..1` intensity scale (`0` = Clear end, `0.5` = Regular midpoint, `1` = Tinted
 * end) across WGSL, CSS, and iOS `UIBlurEffect`, on Apple's iOS/macOS 26/27 dual-exponential curves:
 *
 * - `glass-clear` drives blur (`1.35 → 2.35 → 15.20 pt`) and keeps `tintScale` constant, so it never degrades into an
 *   opaque gray slab.
 * - `glass` drives blur (`2.4 → 7.00 → 18.71 pt`) together with progressive opacity (`tintScale`).
 *
 * A derived material moves as `glass` does, from its own values at 50%.
 */
export function resolveMaterialIntensity(
  preset: MaterialPreset,
  spec: MaterialSpec,
  intensity: MaterialIntensityValue | undefined,
): MaterialSpec {
  if (intensity === undefined || intensity === "regular") return spec;
  const t = materialIntensityFactor(intensity);
  const low = Math.min(1, t / 0.5);
  const high = Math.min(1, Math.max(0, (t - 0.5) / 0.5));
  const clear = preset === "glass-clear";
  const blur = clear
    ? liquidGlassBlur("clear", t) * (spec.blur / 2.35)
    : liquidGlassBlur("regular", t) * (spec.blur / 7);
  const tintScale = clear
    ? spec.tintScale
    : isBaseMaterial(preset)
      ? lerp(Math.max(0.32, spec.tintScale * 0.72), Math.min(0.84, spec.tintScale + 0.17), t)
      : spec.tintScale * glassVeil(t);

  // Native glass hides its lens under the wide blur at 100%, so only a trace of the bend is left there.
  const { airy, dense } = REFRACT_RANGE[clear ? "glass-clear" : "glass"];
  const refractFactor = t <= 0.5 ? lerp(airy, 1, low) : lerp(1, dense, high);
  const dispersionFactor = t <= 0.5 ? 1.2 - 0.2 * low : Math.max(0, 1 - 1.4 * high);
  const iosMaterial: IosBackdropMaterial =
    intensity === "ultraThin"
      ? "ultraThin"
      : intensity === "thin"
        ? "thin"
        : intensity === "thick"
          ? "thick"
          : t <= 0.22
            ? "ultraThin"
            : t <= 0.45
              ? "thin"
              : t >= 0.78
                ? "thick"
                : spec.iosMaterial;
  // A derived material reaches the full strength of its system material at 50%.
  const iosStrength = isBaseMaterial(preset) ? 0.3 + t : (0.3 + t) / 0.8;
  const iosBlurRadius = Math.round(Math.min(IOS_BLUR_FULL_RADIUS, Math.max(4, spec.iosBlurRadius * iosStrength)));
  return {
    ...spec,
    blur: round3(Math.min(60, Math.max(0.25, blur))),
    tintScale: round3(Math.min(0.94, Math.max(0.08, tintScale))),
    refract: round3(Math.min(48, spec.refract * refractFactor)),
    dispersion: round3(spec.dispersion * dispersionFactor),
    // Apple keeps specular glint constant across 0..1 rather than dimming at 100%.
    rimShine: round3(Math.min(0.9, spec.rimShine)),
    noise: round3(Math.min(0.06, spec.noise)),
    iosMaterial,
    iosBlurRadius,
  };
}

/** The spec with another blur radius in points (`0..60`), as the `blur` of a `Panel` asks for. */
export function withBlur(spec: MaterialSpec, blur: number): MaterialSpec {
  const radius = Math.min(60, Math.max(0, blur));
  return { ...spec, blur: round3(radius), iosBlurRadius: Math.round(Math.min(IOS_BLUR_FULL_RADIUS, radius)) };
}
