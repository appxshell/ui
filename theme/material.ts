// Unified cross-platform material registry (decision 0010):
//
// Defines the 7 named optical material presets (`MaterialPreset`) shared across themes, `<Bar>`, `<Button>`
// and built-in overlays, together with their deterministic Native, WGSL shader, and CSS fallback
// mappings. All 7 presets (including `acrylic` and `mica`) operate as pure view-level materials so
// they can float over in-app wallpapers and content without depending on OS desktop wallpaper hooks.

/** The five stacking layers, bottom to top. The order is fixed and is not a token. */
export const LAYERS = ["base", "content", "chrome", "modal", "float"] as const;
export type Layer = (typeof LAYERS)[number];

/**
 * The 7 named translucent material presets ordered as 4 Liquid Glass presets (`glass-clear`, `glass`, `mist`, `frosted`
 * — aligned with NSH's `glass` / `glass-clear` naming and rendered via native `glassEffect` where supported) followed
 * by 3 specialty optical materials (`acrylic`, `smoked`, `mica`).
 */
export const MATERIAL_PRESETS = ["glass-clear", "glass", "mist", "frosted", "acrylic", "smoked", "mica"] as const;
export type MaterialPreset = (typeof MATERIAL_PRESETS)[number];

/** All valid values for a layer's `material` field or component `material` shorthand (`"none"` = opaque solid). */
export const MATERIALS = ["none", ...MATERIAL_PRESETS] as const;
export type Material = (typeof MATERIALS)[number];

/** Optical clarity for Liquid Glass materials: `"regular"` (frosted default) vs `"clear"` (crystal lens). */
export const MATERIAL_CLARITIES = ["regular", "clear"] as const;
export type MaterialClarity = (typeof MATERIAL_CLARITIES)[number];

/** Fine-grained per-instance optical overrides applied on top of preset + clarity + intensity. */
export type MaterialOpticsOverride = {
  /** Blur radius in points (WGSL & CSS). */
  blur?: number;
  /** Veil opacity multiplier (`0..0.94`). */
  tintScale?: number;
  /** Bevel band width in points (`0` = flat). */
  bevel?: number;
  /** Bezel convex refraction pull in points. */
  refract?: number;
  /** Edge chromatic RGB dispersion strength. */
  dispersion?: number;
  /** Fine physical-pixel film-grain noise amplitude (`0..0.08`). */
  noise?: number;
  /** Fluent-style luminosity flattening (`0..0.85`). */
  luminosity?: number;
  /** Backdrop brightness multiplier (`< 1` dims content beneath HUD surfaces). */
  dim?: number;
  /** Shorthand saturation override applied to both light and dark modes (overridden by `lightSat`/`darkSat`). */
  saturate?: number;
  /** Saturation multiplier in light appearance. */
  lightSat?: number;
  /** Saturation multiplier in dark appearance. */
  darkSat?: number;
  /** Specular edge lighting geometry (`"diagonal"` 45° or `"along"` horizontal). */
  rimMode?: RimMode;
  /** Specular rim intensity (`0..1.5`). */
  rimShine?: number;
};

/** Full declarative material configuration shared across `<Button>`, `<IconButton>`, overlays, and preferences. */
export type MaterialOptions = MaterialOpticsOverride & {
  /**
   * Physical material preset (`"glass"`, `"glass-clear"`, `"mist"`, `"frosted"`, `"acrylic"`, `"smoked"`, `"mica"`, or
   * `"none"`).
   */
  kind?: Material;
  /** Optical clarity (`"regular"` frosted vs `"clear"` crystal; inherits global preference when omitted). */
  clarity?: MaterialClarity;
  /** Optical thickness tier (`"ultraThin" | "thin" | "regular" | "thick"`) or `0..1` value (inherits global preference). */
  intensity?: MaterialIntensityValue;
  /** Explicit OKLCH tint override (`null` restores untinted system glass). */
  tint?: string | null;
  /** Rendering backend override (`"auto" | "native" | "shader" | "css" | "solid"`; inherits global preference). */
  backend?: MaterialBackend;
};

/**
 * Unified `material` prop accepted by `<Button>` and `<IconButton>`:
 *
 * - `boolean`: `true` enables default glass (following theme/preferences); `false` forces opaque solid (`"none"`)
 * - `Material`: named preset shorthand (`"glass"`, `"glass-clear"`, `"mist"`, `"frosted"`, `"acrylic"`, `"smoked"`,
 *   `"mica"`, `"none"`)
 * - `MaterialOptions`: structured configuration with kind, clarity, intensity, tint, backend, and fine-grained optics
 */
export type MaterialProp = boolean | Material | MaterialOptions;

/** Normalized material request produced by `normalizeMaterialProp()`. */
export type NormalizedMaterial = {
  readonly preset: Material;
  readonly clarity?: MaterialClarity;
  readonly intensity?: MaterialIntensityValue;
  readonly tint?: string | null;
  readonly backend?: MaterialBackend;
  readonly optics?: MaterialOpticsOverride;
};

/** Discrete thickness tiers aligned with Apple `UIBlurEffect.Style` / SwiftUI `Material`. */
export const MATERIAL_INTENSITIES = ["ultraThin", "thin", "regular", "thick"] as const;
export type MaterialIntensity = (typeof MATERIAL_INTENSITIES)[number];

/**
 * Material intensity: a named thickness tier (`"ultraThin" | "thin" | "regular" | "thick"`) or normalized `0..1` value
 * (`0` = airiest clarity, `0.5` = balanced, `1` = densest frost).
 */
export type MaterialIntensityValue = MaterialIntensity | number;

/** Canonical normalized `0..1` optical intensity for each named thickness tier. */
export const MATERIAL_INTENSITY_FACTOR: Record<MaterialIntensity, number> = {
  ultraThin: 0.15,
  thin: 0.35,
  regular: 0.5,
  thick: 0.85,
};

/** Effective rendering backend chosen for a material on the active host. */
export type MaterialPath = "native" | "shader" | "css" | "solid";

/** Explicit or automatic rendering backend selector for `material={{ backend }}` and `Preferences.material.backend`. */
export type MaterialBackend = "auto" | MaterialPath;

/**
 * Physical face-transfer and specular glint parameters for Liquid Glass presets (`glass-clear`, `glass`, `mist`,
 * `frosted`), fitted to Apple's iOS/macOS 26/27 color-transfer pipeline (separate luminance S-curve lift + independent
 * chroma gain + chromatic super-SDR glint + orthogonal dark contour).
 */
export type GlassTransferModel = {
  /** Whether the Liquid Glass luminance/chroma transfer model applies (`false` for specialty `acrylic`/`smoked`/`mica`). */
  readonly enabled: boolean;
  /** Premultiplied neutral emission RGB added before transmitted backdrop (`[r, g, b]` in 0..1). */
  readonly emissionRgb: readonly [number, number, number];
  /** Transmittance multiplier applied to S-curve-lifted backdrop luminance (`0..1`). */
  readonly transmittance: number;
  /** S-curve luminance lift `Y + L * Y * (1 - Y)` keeping midtones luminous on dark glass. */
  readonly lumaLift: number;
  /** Independent chroma multiplier applied to `(backdrop - Y)` so color stays vivid through frost. */
  readonly chromaGain: number;
  /** Dense-face weight (`0..1`): the diffuse layer ignores the lens and over-range colors keep their hue. */
  readonly dense: number;
  /** Corner radius scale of the lens field: below `1` the refracted fold turns tighter around corners. */
  readonly fold: number;
  /** Weight of the diagonal key/fill glint (`0..1`); toward 100% native corners keep only the even hairline. */
  readonly glintDirection: number;
  /** Super-SDR bright target luminance for specular glint (`1.6` regular, `2.34` clear). */
  readonly glintLuminance: number;
  /** Self-face amplification in specular glint (`0` regular, `3.58` clear for luminous rim halo). */
  readonly glintFaceGain: number;
  /** Face chroma amplification in specular glint (`2.85` regular, `0.78` clear). */
  readonly glintVibrancy: number;
  /** Peak absorption of the orthogonal dark border (`0..1.5`). */
  readonly contourStrength: number;
  /** Concentration of dark border perpendicular to the light axis (`0` uniform, `1` strictly orthogonal to glint). */
  readonly contourDirectionality: number;
  /** Peak inner bevel shadow absorbing transmitted light only (never shades emission). */
  readonly bevelShadowStrength: number;
};

/**
 * Edge specular lighting geometry calibrated against Apple iOS 26 / macOS 26 (Glisse): diagonal 45° or horizontal
 * top/bottom.
 */
export const RIM_MODES = ["diagonal", "along"] as const;
export type RimMode = (typeof RIM_MODES)[number];

/** IOS `UIBlurEffectStyle` names accepted by NSH `ios.backdropMaterial`. */
export const IOS_BACKDROP_MATERIALS = ["ultraThin", "thin", "regular", "thick", "chrome"] as const;
export type IosBackdropMaterial = (typeof IOS_BACKDROP_MATERIALS)[number];

/** MacOS `NSVisualEffectMaterial` names used by named presets and semantic surface slots. */
export const MACOS_BACKDROP_MATERIALS = [
  "titlebar",
  "menu",
  "popover",
  "sidebar",
  "headerView",
  "sheet",
  "hudWindow",
  "toolTip",
  "underWindowBackground",
] as const;
export type MacOsBackdropMaterial = (typeof MACOS_BACKDROP_MATERIALS)[number];

/** Where a surface is hosted: `"view"` inside the main window, or `"popup"` in a separate popup window. */
export type SurfaceHost = "view" | "popup";

/** Semantic backdrop role overriding the default macOS `NSVisualEffectMaterial` and blending mode. */
export type SurfaceSlot =
  "sidebar" | "titlebar" | "header" | "menu" | "popover" | "tooltip" | "sheet" | "toast" | "hud";

/** Pure platform backdrop descriptor consumed by `components/core/material.ts` for CSS/platform blur surfaces. */
export type PlatformBackdropSpec = {
  ios?: { backdropMaterial: IosBackdropMaterial };
  macos?: {
    backdrop: {
      material: MacOsBackdropMaterial;
      blending: "withinWindow" | "behindWindow";
      state?: "active";
    };
  };
  windows?: { backdrop: { material: "blur" } };
};

/** Pure CSS backdrop optics bundle returned by `resolveCssMaterialStyle()`. */
export type CssMaterialStyle = {
  readonly backdropFilter: string;
  readonly backgroundImage: string;
  readonly boxShadow: string;
  /** Pure inner glass rim highlights (`inset ...`) rendered above masked backdrop clips so borders stay luminous. */
  readonly rimShadow: string;
  /** Soft outer elevation shadow without dark outline strokes. */
  readonly outerShadow: string;
  /**
   * Solid-alpha OKLCH mask applied on iOS / macOS so NSH's `backdropFilter` draws an exact-radius pure Gaussian blur
   * without Apple's tinted system vibrancy layer.
   */
  readonly maskImage?: string;
  /**
   * Second, small blur stacked over the masked wide one (dense `glass` on iOS / macOS), so no sharp shape shows
   * through.
   */
  readonly coreFilter?: string;
  /** `maskImage` of the `coreFilter` layer; fades it in from 0% to 50% intensity. */
  readonly coreMaskImage?: string;
};

/** Edge that carries the strongest blur in `<ProgressiveBlur>`. */
export type ProgressiveBlurEdge = "top" | "bottom" | "left" | "right";

/** One stacked layer of a NSH progressive blur (`backdropFilter` + `maskImage`). */
export type ProgressiveBlurLayer = {
  readonly id: string;
  readonly blur: number;
  readonly backdropFilter: string;
  readonly maskImage: string;
};

/** Number of doubling blur bands recommended by NSH (`docs/styling/#progressive-blur`) for seamless banding-free fade. */
export const PROGRESSIVE_BLUR_LAYERS = 5;

/** Cross-platform optical recipe for one named material preset across Native, WGSL, and CSS backends. */
export type MaterialSpec = {
  /** Blur radius in points for WGSL shader and non-iOS CSS `backdropFilter`. */
  readonly blur: number;
  /** Saturation multiplier in light appearance. */
  readonly lightSat: number;
  /** Saturation multiplier in dark appearance (capped to prevent neon bleed). */
  readonly darkSat: number;
  /** Brightness gain multiplier in dark appearance (Glisse ~1.1 prevents dark glass from looking muddy). */
  readonly darkGain: number;
  /** Multiplier applied to `glass-tint` alpha channel. */
  readonly tintScale: number;
  /** Bevel band width in points driving the quarter-circle bezel refraction & 3D normal slope (0 = flat). */
  readonly bevel: number;
  /** Quarter-circle bezel lens inward sampling distance at the edge in points (`refract * (1 - sqrt((2 - x) * x))`). */
  readonly refract: number;
  /** `refract` multiplier at 0% intensity, easing to `1` at 50% (default `1.2`). */
  readonly airyRefract?: number;
  /** `refract` multiplier at 100% intensity, easing from `1` at 50% (default `0.42`). */
  readonly denseRefract?: number;
  /** Chromatic RGB wavelength split ratio along the refraction vector (0..1; Liquid Glass ~0.18..0.28). */
  readonly dispersion: number;
  /** Edge lighting geometry: `"diagonal"` (45° upper-left + lower-right echo) or `"along"` (top/bottom horizontal). */
  readonly rimMode: RimMode;
  /** Specular rim intensity (0..1.5; automatically softened by 0.44× in dark mode). */
  readonly rimShine: number;
  /** Volumetric inner bevel shading, 3D Fresnel grazing lift and warm bottom caustic intensity (0..1). */
  readonly innerShade: number;
  /** Fine film-grain noise amplitude in WGSL (0..0.2; WinUI Acrylic ~0.024, Mica ~0.012). */
  readonly noise: number;
  /** Luminosity blend strength in WGSL (0..1; dampens high-contrast backdrop spikes like Fluent Acrylic). */
  readonly luminosity: number;
  /** Backdrop brightness multiplier in WGSL & CSS (`< 1` dims bright content beneath HUD surfaces; 1 = neutral). */
  readonly dim: number;
  /** Prefer WGSL over native `glassEffect` on non-native hosts when system glass does not match the preset's optics. */
  readonly preferShader: boolean;
  /** NSH `glassEffect` base variant (`"clear" | "regular" | "none"`). */
  readonly nativeGlass: "clear" | "regular" | "none";
  /** IOS `UIBlurEffectStyle` paired with proportional intensity radius (`iosBlurRadius`, full at 30pt). */
  readonly iosMaterial: IosBackdropMaterial;
  /** IOS `backdropFilter` blur radius controlling `UIBlurEffect` material intensity (30pt = 100%). */
  readonly iosBlurRadius: number;
  /** Default macOS `NSVisualEffectMaterial` when no semantic `slot` overrides it. */
  readonly macosMaterial: MacOsBackdropMaterial;
  /** Whether Windows popup blur (`windows.backdrop: { material: "blur" }`) applies. */
  readonly windowsBlur: boolean;
};

/** Full-strength blur radius on iOS where NSH maps blur radius to `UIBlurEffect` intensity (30pt = 100%). */
export const IOS_BLUR_FULL_RADIUS = 30;

/** Default translucent material preset for each stacking layer when a caller requests one without naming a preset. */
export const DEFAULT_LAYER_MATERIAL: Record<Layer, MaterialPreset> = {
  base: "mica",
  content: "glass",
  chrome: "mist",
  modal: "frosted",
  float: "glass",
};

/**
 * Canonical cross-platform parameter registry for all 7 named material presets (4 Liquid Glass + 3 specialty). Themes
 * may override via `ui.controls.materials`.
 */
export const MATERIAL_REGISTRY: Record<MaterialPreset, MaterialSpec> = {
  "glass-clear": {
    blur: 2.35,
    lightSat: 1.06,
    darkSat: 1.06,
    darkGain: 1.0,
    tintScale: 0.126,
    bevel: 21,
    refract: 38,
    airyRefract: 1.11,
    denseRefract: 0.2,
    dispersion: 0.004,
    rimMode: "diagonal",
    rimShine: 0.6,
    innerShade: 0,
    noise: 0.0015,
    luminosity: 0,
    dim: 1,
    preferShader: false,
    nativeGlass: "clear",
    iosMaterial: "ultraThin",
    iosBlurRadius: 22,
    macosMaterial: "popover",
    windowsBlur: true,
  },
  glass: {
    blur: 7,
    lightSat: 1.12,
    darkSat: 0.94,
    darkGain: 1.06,
    tintScale: 0.56,
    bevel: 17,
    refract: 26,
    airyRefract: 1.07,
    denseRefract: 0.2,
    dispersion: 0.002,
    rimMode: "diagonal",
    rimShine: 0.6,
    innerShade: 0.036,
    noise: 0.003,
    luminosity: 0.06,
    dim: 1,
    preferShader: false,
    nativeGlass: "regular",
    iosMaterial: "regular",
    iosBlurRadius: 30,
    macosMaterial: "popover",
    windowsBlur: true,
  },
  mist: {
    blur: 12.5,
    lightSat: 1.14,
    darkSat: 1.06,
    darkGain: 1.06,
    tintScale: 0.52,
    bevel: 0,
    refract: 0,
    dispersion: 0,
    rimMode: "along",
    rimShine: 0.42,
    innerShade: 0,
    noise: 0.003,
    luminosity: 0.1,
    dim: 1,
    preferShader: false,
    nativeGlass: "regular",
    iosMaterial: "chrome",
    iosBlurRadius: 24,
    macosMaterial: "headerView",
    windowsBlur: true,
  },
  frosted: {
    blur: 18,
    lightSat: 1.06,
    darkSat: 1.0,
    darkGain: 1.06,
    tintScale: 0.68,
    bevel: 10,
    refract: 4.6,
    dispersion: 0,
    rimMode: "diagonal",
    rimShine: 0.54,
    innerShade: 0.036,
    noise: 0.004,
    luminosity: 0.14,
    dim: 1,
    preferShader: false,
    nativeGlass: "regular",
    iosMaterial: "thick",
    iosBlurRadius: 26,
    macosMaterial: "sheet",
    windowsBlur: true,
  },
  acrylic: {
    blur: 24,
    lightSat: 1.42,
    darkSat: 1.3,
    darkGain: 1.06,
    tintScale: 0.64,
    bevel: 0,
    refract: 0,
    dispersion: 0,
    rimMode: "along",
    rimShine: 0.3,
    innerShade: 0,
    noise: 0.022,
    luminosity: 0.34,
    dim: 1,
    preferShader: true,
    nativeGlass: "none",
    iosMaterial: "regular",
    iosBlurRadius: 30,
    macosMaterial: "menu",
    windowsBlur: true,
  },
  smoked: {
    blur: 20,
    lightSat: 1.24,
    darkSat: 1.24,
    darkGain: 1.05,
    tintScale: 0.42,
    bevel: 0,
    refract: 0,
    dispersion: 0,
    rimMode: "diagonal",
    rimShine: 0.36,
    innerShade: 0.1,
    noise: 0.01,
    luminosity: 0.2,
    dim: 0.86,
    preferShader: false,
    nativeGlass: "none",
    iosMaterial: "thick",
    iosBlurRadius: 28,
    macosMaterial: "hudWindow",
    windowsBlur: true,
  },
  mica: {
    blur: 36,
    lightSat: 1.22,
    darkSat: 1.18,
    darkGain: 1.04,
    tintScale: 0.86,
    bevel: 0,
    refract: 0,
    dispersion: 0,
    rimMode: "along",
    rimShine: 0.2,
    innerShade: 0,
    noise: 0.012,
    luminosity: 0.55,
    dim: 1,
    preferShader: true,
    nativeGlass: "none",
    iosMaterial: "thick",
    iosBlurRadius: 30,
    macosMaterial: "underWindowBackground",
    windowsBlur: false,
  },
};

/** Resolves a `MaterialIntensityValue` tier or normalized numeric value (`0..1`) into a clamped `0..1` optical position. */
export function materialIntensityFactor(intensity: MaterialIntensityValue | undefined): number {
  if (intensity === undefined) return MATERIAL_INTENSITY_FACTOR.regular;
  if (typeof intensity === "number") {
    return Number.isFinite(intensity) ? round3(Math.min(1, Math.max(0, intensity))) : MATERIAL_INTENSITY_FACTOR.regular;
  }
  return MATERIAL_INTENSITY_FACTOR[intensity];
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Value at intensity `t` on the straight track through the three native captures at 0%, 50% and 100%. */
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

/** Blur kernel of the WGSL material: `sharpWeight` of a sharp Gaussian over a wide one; sigmas in points. */
export type BlurKernel = { readonly sharpSigma: number; readonly sharpWeight: number; readonly wideSigma: number };

/**
 * Resolves a WGSL blur radius into its kernel, fitted on native macOS captures at 0%, 50% and 100%. At 50% `glass` /
 * `glass-clear` are a sharp core plus a wide diffuse layer (about 15 pt on `glass`, so vivid shapes tint the whole face
 * around them). Toward `0` the core of `glass` takes over (86%) and the diffuse layer keeps its reach, while
 * `glass-clear` eases into a single Gaussian. At `1` both are one wide Gaussian (about 12.5 pt and 13.7 pt). Every
 * other preset is a single Gaussian (`sharpWeight` 0).
 */
export function resolveBlurKernel(
  preset: MaterialPreset,
  blur: number,
  intensity?: MaterialIntensityValue,
): BlurKernel {
  const u = Math.min(1, Math.max(0, (blur - 3.5) / 6.5));
  const single = blur * lerp(0.48, 0.72, u * u * (3 - 2 * u));
  if (preset !== "glass" && preset !== "glass-clear") {
    return { sharpSigma: 0, sharpWeight: 0, wideSigma: round3(single) };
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

/**
 * Computes the Apple iOS/macOS 26/27 luminance/chroma face-transfer model and specular glint target for Liquid Glass
 * presets (`glass-clear`, `glass`, `mist`, `frosted`). Specialty presets (`acrylic`, `smoked`, `mica`) return `enabled:
 * false` and continue using the Fluent luminosity / HUD dimming pipeline.
 */
export function resolveGlassTransfer(
  preset: MaterialPreset,
  dark: boolean,
  intensity?: MaterialIntensityValue,
  clarity?: MaterialClarity,
): GlassTransferModel {
  const isLiquid = preset === "glass-clear" || preset === "glass" || preset === "mist" || preset === "frosted";
  if (!isLiquid) {
    return {
      enabled: false,
      emissionRgb: [0, 0, 0],
      transmittance: 1,
      lumaLift: 0,
      chromaGain: 1,
      dense: 0,
      fold: 1,
      glintDirection: 1,
      glintLuminance: 1.6,
      glintFaceGain: 0,
      glintVibrancy: 1.6,
      contourStrength: dark ? 0.28 : 0.14,
      contourDirectionality: 0.75,
      bevelShadowStrength: 0,
    };
  }

  const isClear = preset === "glass-clear" || clarity === "clear";
  if (isClear) {
    // Fitted on native captures: a thin even emission over a nearly untouched backdrop. Light glass mutes the backdrop
    // slightly toward 50% and restrains its glint, so edges stay colorful instead of blowing out to solid white.
    const s = materialIntensityFactor(intensity);
    const clearEm = dark ? captured(s, 0.14, 0.126, 0.163) : captured(s, 0.148, 0.188, 0.305);
    return {
      enabled: true,
      emissionRgb: [clearEm, clearEm, clearEm],
      transmittance: dark ? captured(s, 0.944, 0.954, 0.845) : captured(s, 0.924, 0.875, 0.75),
      lumaLift: 0,
      chromaGain: dark ? captured(s, 1.057, 1.057, 1.015) : captured(s, 1.027, 0.949, 0.72),
      dense: 0,
      fold: captured(s, 0.93, 1, 1),
      glintDirection: captured(s, 1, 1, 0.2),
      glintLuminance: dark ? captured(s, 2.34, 2.34, 3) : 1.75,
      glintFaceGain: dark ? 3.58 : 1.15,
      glintVibrancy: 0.78,
      contourStrength: dark ? 0.37 : 0.22,
      contourDirectionality: 1,
      bevelShadowStrength: 0,
    };
  }

  const baseT = materialIntensityFactor(intensity);
  const s = preset === "mist" ? Math.max(0, baseT - 0.12) : preset === "frosted" ? Math.min(1, baseT + 0.28) : baseT;
  // Smooth C-infinity midpoint bell (`0` at 0% & 100%, `1` at 50%) so midpoint calibration never disturbs locked endpoints.
  const midBump = 4 * s * (1 - s);
  // Only `glass` was measured: it follows the native captures, while `mist` / `frosted` keep their own curves.
  const isGlass = preset === "glass";

  if (dark) {
    // macOS 26 real-device calibrated dark regular glass (strictly neutral emission + backdrop-driven color bleed):
    // - Zero hardcoded blue/cool bias in emission (`[em, em, em]`): hue comes purely from transmitted backdrop chroma
    //   and WGSL dual-scale ambient color bleed so cool wallpapers bloom slate-blue and warm wallpapers bloom warm-gray.
    // - `mist` / `frosted` keep emission low and transmittance high near 50% so shadows stay deep.
    // - `glass` is fitted on native captures at 0%, 50% and 100%: a denser face that mutes backdrop luminance but keeps
    //   its chroma.
    const transmittance = isGlass
      ? captured(s, 0.44, 0.36, 0.413)
      : round3(lerp(0.46, 0.6, s ** 2.5) + 0.065 * midBump);
    const lumaLift = isGlass ? captured(s, -0.12, 0, 0) : round3(0.2 + 0.08 * midBump);
    const chromaGain = isGlass ? captured(s, 0.55, 0.85, 0.661) : round3(lerp(0.48, 0.47, s) + 0.145 * midBump);
    const em = isGlass ? captured(s, 0.222, 0.238, 0.145) : round3(lerp(0.2, 0.088, s ** 1.8) - 0.036 * midBump);
    const contourStrength = round3(0.42 * (1 + 0.35 * s));
    return {
      enabled: true,
      emissionRgb: [em, em, em],
      transmittance,
      lumaLift,
      chromaGain,
      dense: isGlass ? 1 : 0,
      fold: 1,
      glintDirection: isGlass ? captured(s, 1, 1, 0.2) : 1,
      glintLuminance: 1.5,
      glintFaceGain: 0,
      glintVibrancy: 1.15,
      contourStrength,
      contourDirectionality: 0.88,
      bevelShadowStrength: preset === "mist" ? 0 : 0.025,
    };
  }

  // Apple light regular glass: strictly neutral pearl-white frosted veil paired with WGSL dual-scale ambient color
  // bleed. Zero hardcoded hue in emission (`[emAlpha, emAlpha, emAlpha]`). `mist` / `frosted` keep
  // `emAlpha + transmittance >= 1.0` near 50% so white backdrops stay crisp white.
  // `glass` is fitted on native captures at 0%, 50% and 100%: a dense pearl veil (about 235/255 over light gray at 50%)
  // that mutes backdrop luminance and keeps more of its chroma, so shapes read as tints rather than showing through.
  const emAlpha = isGlass ? captured(s, 0.566, 0.77, 0.835) : round3(lerp(0.54, 0.49, s ** 2.5) + 0.015 * midBump);
  return {
    enabled: true,
    emissionRgb: [emAlpha, emAlpha, emAlpha],
    transmittance: isGlass ? captured(s, 0.385, 0.215, 0.14) : round3(lerp(0.45, 0.53, s ** 2.5) + 0.012 * midBump),
    lumaLift: isGlass ? captured(s, 1.02, -0.4, 0) : round3(lerp(0.18, 0.06, s) + 0.1 * midBump),
    chromaGain: isGlass ? captured(s, 0.5, 0.55, 0.367) : round3(lerp(0.78, 0.4, s) - 0.04 * midBump),
    dense: isGlass ? 1 : 0,
    fold: 1,
    glintDirection: isGlass ? captured(s, 1, 1, 0.2) : 1,
    glintLuminance: 1.6,
    glintFaceGain: 0,
    glintVibrancy: 2.85,
    // The measured `glass` edge is a bright hairline with no dark contour.
    contourStrength: isGlass ? 0 : 0.54,
    contourDirectionality: 0.48,
    bevelShadowStrength: preset === "mist" ? 0 : 0.062,
  };
}

/**
 * Scales a `MaterialSpec` uniformly across WGSL, CSS, and iOS `UIBlurEffect` along the normalized `0..1` intensity
 * scale (`0` = Clear end, `0.5` = Regular midpoint, `1` = Tinted end), calibrated against Apple's iOS/macOS 26/27
 * Liquid Glass dual-exponential curves:
 *
 * - `clear` (`nativeGlass === "clear"`): drives blur exponentially (`1.35 → 2.35 → 15.20 pt`) while keeping `tintScale`
 *   and specular glint constant so clear glass never degrades into an opaque gray slab.
 * - `regular` (`glass` / `mist` / `frosted`): drives dual-exponential blur (`2.4 → 7.00 → 18.71 pt` scaled to preset)
 *   together with progressive opacity (`tintScale`) while keeping specular glint crisp.
 */
export function resolveMaterialIntensity(
  spec: MaterialSpec,
  intensity: MaterialIntensityValue | undefined,
): MaterialSpec {
  if (intensity === undefined || intensity === "regular") return spec;
  const t = materialIntensityFactor(intensity);
  const low = Math.min(1, t / 0.5);
  const high = Math.min(1, Math.max(0, (t - 0.5) / 0.5));

  let blur: number;
  let tintScale: number;
  if (spec.nativeGlass === "clear") {
    const scale = spec.blur / 2.35;
    blur = liquidGlassBlur("clear", t) * scale;
    // Clear glass keeps constant neutral transmission across 0..1; only blur rises with the slider.
    tintScale = spec.tintScale;
  } else if (spec.nativeGlass === "regular") {
    const scale = spec.blur / 7;
    blur = liquidGlassBlur("regular", t) * scale;
    const minVeil = Math.max(0.32, spec.tintScale * 0.72);
    const maxVeil = Math.min(0.84, spec.tintScale + 0.17);
    tintScale = lerp(minVeil, maxVeil, t);
  } else {
    const minBlur = Math.max(4.5, spec.blur * 0.38);
    const maxBlur = Math.max(22, spec.blur * 1.65);
    blur = t < 0.5 ? minBlur + (spec.blur - minBlur) * low * low : spec.blur + (maxBlur - spec.blur) * high * high;
    const minVeil = spec.tintScale * 0.65;
    const maxVeil = Math.min(0.92, spec.tintScale + 0.14);
    tintScale = lerp(minVeil, maxVeil, t);
  }

  // Native glass hides its lens under the wide blur at 100%, so only a trace of the bend is left there.
  const refractFactor = t <= 0.5 ? lerp(spec.airyRefract ?? 1.2, 1, low) : lerp(1, spec.denseRefract ?? 0.42, high);
  const dispersionFactor = t <= 0.5 ? 1.2 - 0.2 * low : Math.max(0, 1 - 1.4 * high);
  // Apple keeps specular glint constant across 0..1 rather than dimming at 100%.
  const rimScale = 1;
  const innerShadeScale = t <= 0.5 ? 0.75 + 0.25 * low : 1 + 0.25 * high;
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
  const iosBlurRadius = Math.round(Math.min(IOS_BLUR_FULL_RADIUS, Math.max(4, spec.iosBlurRadius * (0.3 + t))));
  return {
    ...spec,
    blur: round3(Math.min(60, Math.max(0.25, blur))),
    tintScale: round3(Math.min(0.94, Math.max(0.08, tintScale))),
    refract: round3(Math.min(48, spec.refract * refractFactor)),
    dispersion: round3(spec.dispersion * dispersionFactor),
    rimShine: round3(Math.min(0.9, spec.rimShine * rimScale)),
    innerShade: round3(Math.min(0.4, spec.innerShade * innerShadeScale)),
    noise: round3(Math.min(0.06, spec.noise * (spec.nativeGlass !== "none" ? 1 : 0.7 + 0.6 * t))),
    luminosity: round3(Math.min(0.85, spec.luminosity * (t < 0.5 ? 0.6 + 0.4 * low : 1 + 0.6 * high))),
    iosMaterial,
    iosBlurRadius,
  };
}

/**
 * Normalizes a component's `material?: MaterialProp` alongside its host fallback (the layer's theme material or control
 * default `"glass"`) and global preference clarity (`"regular" | "clear"`) into a canonical `NormalizedMaterial`.
 */
export function normalizeMaterialProp(
  prop: MaterialProp | undefined,
  fallback: Material,
  defaultClarity: MaterialClarity = "regular",
): NormalizedMaterial {
  if (prop === undefined) {
    if (fallback === "none") return { preset: "none" };
    if (fallback === "glass" && defaultClarity === "clear") return { preset: "glass-clear", clarity: "clear" };
    return { preset: fallback, clarity: fallback === "glass-clear" ? "clear" : undefined };
  }
  if (prop === false || prop === "none") return { preset: "none" };
  if (prop === true) {
    const base = fallback === "none" ? "glass" : fallback;
    if (base === "glass" && defaultClarity === "clear") return { preset: "glass-clear", clarity: "clear" };
    return { preset: base, clarity: base === "glass-clear" ? "clear" : undefined };
  }
  if (prop === "glass-clear") return { preset: "glass-clear", clarity: "clear" };
  if (typeof prop === "string") {
    if (prop === "glass" && defaultClarity === "clear") return { preset: "glass-clear", clarity: "clear" };
    return { preset: prop };
  }

  const rawKind = prop.kind;
  if (rawKind === "none") return { preset: "none" };
  const resolvedKind: MaterialPreset = rawKind ?? (fallback === "none" ? "glass" : fallback);
  const clarity = prop.clarity ?? (resolvedKind === "glass-clear" ? "clear" : undefined);
  const effectiveClarity = clarity ?? defaultClarity;
  const preset: MaterialPreset =
    resolvedKind === "glass"
      ? effectiveClarity === "clear"
        ? "glass-clear"
        : "glass"
      : resolvedKind === "glass-clear" && clarity === "regular"
        ? "glass"
        : resolvedKind;

  const optics: MaterialOpticsOverride = {};
  if (prop.blur !== undefined) optics.blur = prop.blur;
  if (prop.tintScale !== undefined) optics.tintScale = prop.tintScale;
  if (prop.bevel !== undefined) optics.bevel = prop.bevel;
  if (prop.refract !== undefined) optics.refract = prop.refract;
  if (prop.dispersion !== undefined) optics.dispersion = prop.dispersion;
  if (prop.noise !== undefined) optics.noise = prop.noise;
  if (prop.luminosity !== undefined) optics.luminosity = prop.luminosity;
  if (prop.dim !== undefined) optics.dim = prop.dim;
  if (prop.saturate !== undefined) optics.saturate = prop.saturate;
  if (prop.lightSat !== undefined) optics.lightSat = prop.lightSat;
  if (prop.darkSat !== undefined) optics.darkSat = prop.darkSat;
  if (prop.rimMode !== undefined) optics.rimMode = prop.rimMode;
  if (prop.rimShine !== undefined) optics.rimShine = prop.rimShine;

  return {
    preset,
    clarity,
    intensity: prop.intensity,
    tint: prop.tint,
    backend: prop.backend,
    optics: Object.keys(optics).length > 0 ? optics : undefined,
  };
}

/**
 * Applies optional clarity adjustment (`"clear"` on non-`clear` Liquid Glass presets) and fine-grained per-instance
 * `MaterialOpticsOverride` fields on top of an intensity-scaled `MaterialSpec`.
 */
export function applyMaterialOptics(
  spec: MaterialSpec,
  optics: MaterialOpticsOverride | undefined,
  clarity?: MaterialClarity,
): MaterialSpec {
  let next = spec;
  if (clarity === "clear" && next.nativeGlass === "regular") {
    next = {
      ...next,
      nativeGlass: "clear",
      blur: round3(Math.max(1.26, next.blur * 0.45)),
      tintScale: round3(Math.max(0.14, next.tintScale * 0.48)),
      refract: round3(Math.max(next.refract, 5.5)),
    };
  }
  if (!optics) return next;
  const lightSat = optics.lightSat ?? optics.saturate ?? next.lightSat;
  const darkSat = optics.darkSat ?? optics.saturate ?? next.darkSat;
  const blur = optics.blur !== undefined ? round3(Math.min(60, Math.max(0, optics.blur))) : next.blur;
  return {
    ...next,
    blur,
    lightSat: round3(Math.min(3, Math.max(0, lightSat))),
    darkSat: round3(Math.min(3, Math.max(0, darkSat))),
    tintScale: optics.tintScale !== undefined ? round3(Math.min(0.94, Math.max(0, optics.tintScale))) : next.tintScale,
    bevel: optics.bevel !== undefined ? round3(Math.min(40, Math.max(0, optics.bevel))) : next.bevel,
    refract: optics.refract !== undefined ? round3(Math.min(48, Math.max(0, optics.refract))) : next.refract,
    dispersion: optics.dispersion !== undefined ? round3(Math.min(1, Math.max(0, optics.dispersion))) : next.dispersion,
    noise: optics.noise !== undefined ? round3(Math.min(0.08, Math.max(0, optics.noise))) : next.noise,
    luminosity:
      optics.luminosity !== undefined ? round3(Math.min(0.85, Math.max(0, optics.luminosity))) : next.luminosity,
    dim: optics.dim !== undefined ? round3(Math.min(1.5, Math.max(0.2, optics.dim))) : next.dim,
    rimMode: optics.rimMode ?? next.rimMode,
    rimShine: optics.rimShine !== undefined ? round3(Math.min(1.5, Math.max(0, optics.rimShine))) : next.rimShine,
    iosBlurRadius:
      optics.blur !== undefined
        ? Math.round(Math.min(IOS_BLUR_FULL_RADIUS, Math.max(0, optics.blur)))
        : next.iosBlurRadius,
  };
}

export type MaterialHost = {
  /** NSH's `platform.os`. */
  os: string;
  /** NSH's `platform.version`: the OS version, the API level on Android, "0.0" on the web. */
  version: string;
  /** NSH's `platform.idiom`. */
  idiom: string;
  /** NSH's `shadersAvailable()`. */
  shaders: boolean;
  /** The system's Increase Contrast setting. */
  contrastHigh?: boolean;
};

const major = (version: string) => Number.parseInt(version, 10) || 0;
const round3 = (n: number) => Math.round(n * 1000) / 1000;

/** Where NSH draws `glassEffect` natively: iOS 26, macOS 26 and Android 13 (API 33) and later. */
export function supportsNativeGlass({ os, version }: Pick<MaterialHost, "os" | "version">): boolean {
  if (os === "ios" || os === "macos") return major(version) >= 26;
  return os === "android" && major(version) >= 33;
}

/** Where NSH draws a `backdropFilter` blur: not on Linux, nor on Android before 12 (API 31). */
export function supportsCssBlur({ os, version }: Pick<MaterialHost, "os" | "version">): boolean {
  if (os === "android") return major(version) >= 31;
  return os === "ios" || os === "macos" || os === "windows" || os === "web";
}

/**
 * Whether the host OS provides a dedicated native platform backdrop (`NSVisualEffectView` on macOS, `UIBlurEffect` on
 * iOS, or `windows.backdrop: blur` on Windows popups) independent of CSS `backdropFilter`.
 */
export function hasPlatformBackdrop(os: string, spec: MaterialSpec, host: SurfaceHost = "view"): boolean {
  if (os === "macos" || os === "ios") return true;
  return os === "windows" && host === "popup" && spec.windowsBlur;
}

/**
 * Resolves the effective rendering backend (`native`, `shader`, `css`, or `solid`) for one named material preset on the
 * current host.
 *
 * - Terminals and Increase Contrast always degrade to `"solid"`.
 * - Explicit `backend` values select that backend when supported (`"native"` covers both Liquid Glass `glassEffect` and
 *   semantic OS backdrops like `NSVisualEffectView` / `UIBlurEffect` / Windows popup blur; `"css"` always renders pure
 *   cross-platform `backdropFilter` without platform backdrop hijacking).
 * - `"auto"` routes by material optics:
 *
 *   1. `preferShader` presets (`acrylic`, `mica`) choose WGSL first for film-grain & luminosity fidelity over in-app
 *      wallpapers;
 *   2. Liquid Glass presets (`clear`, `glass`, `mist`, `frosted`) choose native `glassEffect` on iOS 26+ / macOS 26+ /
 *      Android 13+, otherwise WGSL for bezel refraction & dispersion before falling back to platform backdrop / CSS;
 *   3. Specialty vibrancy presets (`smoked`) choose native OS vibrancy (`NSVisualEffectMaterial` / `UIBlurEffectStyle`)
 *      where available, otherwise WGSL -> CSS -> solid.
 */
export function resolveMaterialPath(
  preset: MaterialPreset,
  host: MaterialHost,
  options: {
    backend?: MaterialBackend;
    allowShader?: boolean;
    hostKind?: SurfaceHost;
    spec?: MaterialSpec;
  } = {},
): MaterialPath {
  const { backend = "auto", allowShader = true, hostKind = "view", spec = MATERIAL_REGISTRY[preset] } = options;
  if (host.idiom === "terminal" || host.contrastHigh || backend === "solid") return "solid";

  const canNativeGlass = spec.nativeGlass !== "none" && supportsNativeGlass(host);
  const canPlatformBackdrop = hasPlatformBackdrop(host.os, spec, hostKind);
  const canNative = canNativeGlass || canPlatformBackdrop;
  const canShader = host.shaders && allowShader;
  const canCss = supportsCssBlur(host);

  if (backend === "native") return canNative ? "native" : canCss ? "css" : "solid";
  if (backend === "shader") return canShader ? "shader" : canCss ? "css" : "solid";
  if (backend === "css") return canCss ? "css" : "solid";

  if (spec.preferShader && canShader) return "shader";
  if (canNativeGlass) return "native";
  if (spec.nativeGlass === "none" && canPlatformBackdrop) return "native";
  if (canShader) return "shader";
  if (canPlatformBackdrop) return "native";
  return canCss ? "css" : "solid";
}

function macosMaterialFor(spec: MaterialSpec, slot?: SurfaceSlot): MacOsBackdropMaterial {
  if (slot === "sidebar") return "sidebar";
  if (slot === "titlebar") return "titlebar";
  if (slot === "header") return "headerView";
  if (slot === "menu") return "menu";
  if (slot === "popover") return "popover";
  if (slot === "tooltip") return "toolTip";
  if (slot === "sheet") return "sheet";
  if (slot === "toast") return "popover";
  if (slot === "hud") return "hudWindow";
  return spec.macosMaterial;
}

/**
 * Pure platform backdrop selector for the CSS/platform blur backend:
 *
 * - IOS: `ios.backdropMaterial` driven by the preset spec
 * - MacOS: semantic `NSVisualEffectMaterial`; `host === "popup"` and window-chrome slots (`sidebar`, `titlebar`) use
 *   `behindWindow` + `state: "active"`, while in-window panels use `withinWindow`
 * - Windows: `{ backdrop: { material: "blur" } }` on popup hosts when `spec.windowsBlur` is enabled
 */
export function resolvePlatformBackdrop(
  os: string,
  spec: MaterialSpec,
  host: SurfaceHost,
  slot?: SurfaceSlot,
): PlatformBackdropSpec {
  if (os === "ios") {
    return { ios: { backdropMaterial: spec.iosMaterial } };
  }
  if (os === "macos") {
    const material = macosMaterialFor(spec, slot);
    const behindWindow = host === "popup" || slot === "sidebar" || slot === "titlebar";
    return {
      macos: {
        backdrop: behindWindow
          ? { material, blending: "behindWindow", state: "active" }
          : { material, blending: "withinWindow" },
      },
    };
  }
  if (os === "windows" && host === "popup" && spec.windowsBlur) {
    return { windows: { backdrop: { material: "blur" } } };
  }
  return {};
}

/**
 * Maps a WGSL blur radius to its visually equivalent CSS Gaussian `backdropFilter: blur(...)` radius:
 *
 * - `0` → `0px`
 * - `0..1.35pt` (`clear` 0% `1.35pt`) maps smoothly to `0.01px`
 * - `1.35..2.4pt` (`regular` 0% `2.4pt`) ramps smoothly from `0.01px` to `0.2px`
 * - `2.4..16pt` (`regular` 50% `7.00pt` → `~4.32px`) converges to `0.88x` at `>= 16pt`
 */
export function resolveCssBlurRadius(blur: number): number {
  if (blur <= 0) return 0;
  if (blur <= 1.35) return round3(0.01 * (blur / 1.35));
  if (blur <= 2.4) return round3(0.01 + 0.19 * ((blur - 1.35) / 1.05) ** 2);
  if (blur >= 16) return round3(blur * 0.88);
  const u = (blur - 2.4) / 13.6;
  return round3(0.2 + 13.88 * u ** 1.12);
}

/**
 * Pure CSS `backdropFilter` expression (`[blur(<blur>px)] [brightness(<gain>)] [contrast(<c>)] saturate(<sat>%)`,
 * Glisse finish order). On iOS / macOS the CSS backend pairs this with a solid-alpha `maskImage` so NSH renders an
 * exact-radius pure Gaussian blur without Apple's tinted system vibrancy layer.
 */
export function resolveCssBackdropFilter(
  _os: string,
  spec: MaterialSpec,
  saturate: number,
  gain = spec.dim,
  contrast = 1,
  cssBlur = resolveCssBlurRadius(spec.blur),
): string {
  const parts: string[] = [];
  if (cssBlur > 0) parts.push(`blur(${cssBlur}px)`);
  const g = round3(gain);
  if (Math.abs(g - 1) > 0.005) parts.push(`brightness(${g})`);
  const c = round3(contrast);
  if (Math.abs(c - 1) > 0.005) parts.push(`contrast(${c})`);
  parts.push(`saturate(${Math.round(saturate * 100)}%)`);
  return parts.join(" ");
}

/** Radius of the small blur over dense CSS `glass`: text behind it dissolves while larger shapes keep their outline. */
const CSS_CORE_BLUR = 1.6;

/** Even `maskImage` that shows a blur layer at `alpha`. */
const solidMask = (alpha: number) => {
  const color = alpha < 1 ? `oklch(0 0 0 / ${round3(alpha)})` : "oklch(0 0 0)";
  return `linear-gradient(${color}, ${color})`;
};

/**
 * Calibrated pure-CSS optical material style (Glisse-inspired 3-layer recipe: `backdropFilter`, directional sheen
 * `backgroundImage`, and multi-layer `boxShadow`) in OKLCH so the CSS fallback maintains crisp glass depth without GPU
 * shaders.
 */
export function resolveCssMaterialStyle(
  os: string,
  spec: MaterialSpec,
  dark: boolean,
  intensity?: MaterialIntensityValue,
  dense = 0,
): CssMaterialStyle {
  const isClear = spec.nativeGlass === "clear";
  const s =
    intensity !== undefined
      ? materialIntensityFactor(intensity)
      : Math.min(1, Math.max(0, Math.log(Math.max(spec.blur, 2.4) / 2.4) / Math.log(18.708 / 2.4)));
  const sat = dark ? spec.darkSat : spec.lightSat;
  const lightLift = !dark ? (isClear ? 1.04 + 0.04 * s : 1.04 - 0.03 * Math.min(1, spec.blur / 20)) : spec.darkGain;
  const contrast = !dark && !isClear ? 1.02 : 1;
  const gain = lerp(lightLift * spec.dim, 1, dense);
  // Dense `glass` mirrors the shader's dual Gaussian: a wide blur whose mask lets part of the backdrop through to a small
  // one. At 100% only the wide blur is left. Hosts without the mask layer keep the single blur.
  const masked = os === "macos" || os === "ios";
  const kernel = resolveBlurKernel("glass", spec.blur, intensity);
  const singleBlur = resolveCssBlurRadius(spec.blur);
  const cssBlur = masked ? round3(lerp(singleBlur, kernel.wideSigma, dense)) : singleBlur;
  const backdropFilter = resolveCssBackdropFilter(os, spec, sat, gain, lerp(contrast, 1, dense), cssBlur);
  // AppKit blurs a downsampled backdrop, so even a tiny radius looks soft. Toward 0% the blur layers fade out instead,
  // and the untouched backdrop shows through as it does behind native glass.
  const reach = Math.min(1, s / 0.5);
  const blurAlpha = dense > 0 ? 1 - kernel.sharpWeight * dense : isClear ? lerp(0.25, 1, reach) : 1;
  const maskImage = masked ? solidMask(blurAlpha) : undefined;
  const coreFilter =
    masked && dense > 0 && kernel.sharpWeight > 0 ? `blur(${round3(CSS_CORE_BLUR * dense)}px)` : undefined;
  const coreMaskImage = coreFilter ? solidMask(lerp(0.5, 1, reach)) : undefined;
  const shine = Math.min(1.2, Math.max(0.1, spec.rimShine));

  if (spec.rimMode === "along") {
    const topGrad = round3((dark ? 0.08 : 0.18) * shine);
    const botGrad = round3((dark ? 0.03 : 0.07) * shine);
    const topRim = round3(Math.min(0.46, (dark ? 0.2 : 0.52) * shine + (dark ? 0.06 : 0.12)));
    const botRim = round3(Math.min(0.24, (dark ? 0.09 : 0.22) * shine));
    const backgroundImage = `linear-gradient(180deg, oklch(1 0 0 / ${topGrad}) 0%, oklch(1 0 0 / 0) 28%, oklch(1 0 0 / 0) 82%, oklch(1 0 0 / ${botGrad}) 100%)`;
    const rimShadow = dark
      ? `inset 0 1px 0 oklch(1 0 0 / ${topRim}), inset 0 -0.5px 0 oklch(1 0 0 / ${botRim}), inset 0 0 0 0.75px oklch(1 0 0 / 0.11)`
      : `inset 0 1px 0 oklch(1 0 0 / ${topRim}), inset 0 -1px 0 oklch(1 0 0 / ${botRim}), inset 0 4px 10px oklch(0 0 0 / 0.01)`;
    const outerShadow = dark ? "0 4px 16px oklch(0 0 0 / 0.2)" : "0 4px 14px oklch(0 0 0 / 0.04)";
    return {
      backdropFilter,
      backgroundImage,
      rimShadow,
      outerShadow,
      boxShadow: `${rimShadow}, ${outerShadow}`,
      ...(maskImage ? { maskImage } : {}),
      ...(coreFilter ? { coreFilter, coreMaskImage } : {}),
    };
  }

  // Clean diagonal 45° glass sheen + Apple-style crisp inner glint + soft bleed glow on clear glass.
  // Regular glass interpolates smoothly from its calibrated 0% to 100% rim endpoints with no midpoint dip or step.
  const shineRatio = shine / 0.6;
  const lightClearFade = !dark && isClear ? 1 - 0.55 * s ** 1.8 : 1;
  const keyGrad = round3(
    (dark
      ? isClear
        ? captured(s, 0.09, 0.09, 0.03)
        : lerp(0.039, 0.045, s)
      : isClear
        ? 0.14 * lightClearFade
        : lerp(0.07, 0.029, s)) * shine,
  );
  const echoGrad = round3(
    (dark
      ? isClear
        ? captured(s, 0.04, 0.04, 0.015)
        : lerp(0.016, 0.018, s)
      : isClear
        ? 0.05 * lightClearFade
        : lerp(0.025, 0.011, s)) * shine,
  );
  const topRim = round3(
    Math.min(
      0.64,
      isClear
        ? ((dark ? captured(s, 0.22, 0.22, 0.42) : 0.34) * shine + (dark ? 0.04 : 0.09)) * lightClearFade
        : (dark ? lerp(0.078, 0.092, s) : lerp(0.182, 0.076, s)) * shineRatio,
    ),
  );
  const botRim = round3(
    Math.min(
      0.34,
      isClear
        ? ((dark ? captured(s, 0.11, 0.11, 0.4) : 0.15) * shine + (dark ? 0.02 : 0.03)) * lightClearFade
        : (dark ? lerp(0.035, 0.041, s) : lerp(0.074, 0.031, s)) * shineRatio,
    ),
  );
  const darkRegularRing = round3(lerp(0.048, 0.06, s));
  const darkRegularBleed = round3(lerp(0.02, 0.03, s));
  const lightRegularRing = round3(lerp(0.13, 0.055, s));
  const lightClearRing = round3(0.22 * lightClearFade);
  const lightClearBleed = round3(0.05 * lightClearFade);
  const bleedGlow = dark
    ? isClear
      ? `, inset 0 0 9px oklch(1 0 0 / ${captured(s, 0.1, 0.1, 0.03)})`
      : `, inset 0 0 6px oklch(1 0 0 / ${darkRegularBleed})`
    : isClear
      ? `, inset 0 0 7px oklch(1 0 0 / ${lightClearBleed})`
      : "";
  const backgroundImage = `linear-gradient(135deg, oklch(1 0 0 / ${keyGrad}) 0%, oklch(1 0 0 / 0) 38%, oklch(1 0 0 / 0) 68%, oklch(1 0 0 / ${echoGrad}) 100%)`;
  const rimShadow = dark
    ? `inset 0 1px 0 oklch(1 0 0 / ${topRim}), inset 0 -0.5px 0 oklch(1 0 0 / ${botRim})${bleedGlow}, inset 0 0 0 0.75px oklch(1 0 0 / ${isClear ? 0.11 : darkRegularRing})`
    : `inset 0 1px 0 oklch(1 0 0 / ${topRim}), inset 0 -0.5px 0 oklch(1 0 0 / ${botRim})${bleedGlow}, inset 0 0 0 0.75px oklch(1 0 0 / ${isClear ? lightClearRing : lightRegularRing})`;
  const outerShadow = dark
    ? "0 8px 24px oklch(0 0 0 / 0.24)"
    : "0 6px 18px oklch(0 0 0 / 0.065), 0 1px 3px oklch(0 0 0 / 0.03)";
  return {
    backdropFilter,
    backgroundImage,
    rimShadow,
    outerShadow,
    boxShadow: `${rimShadow}, ${outerShadow}`,
    ...(maskImage ? { maskImage } : {}),
    ...(coreFilter ? { coreFilter, coreMaskImage } : {}),
  };
}

const PROGRESSIVE_DIR: Record<ProgressiveBlurEdge, string> = {
  top: "to top",
  bottom: "to bottom",
  left: "to left",
  right: "to right",
};

/**
 * Generates NSH's 5-band doubling-radius progressive blur stack (`docs/styling/#progressive-blur`): each layer doubles
 * the blur radius and fades in via an OKLCH alpha `maskImage` toward `edge`, keeping transitions banding-free and
 * tint-free across iOS, macOS, Android 12+, Windows, and Web.
 */
export function resolveProgressiveBlurLayers(
  edge: ProgressiveBlurEdge,
  maxRadius = 20,
  layers = PROGRESSIVE_BLUR_LAYERS,
): readonly ProgressiveBlurLayer[] {
  const count = Math.max(1, Math.round(layers));
  const radius = Math.max(0, maxRadius);
  if (radius === 0) return [];
  const dir = PROGRESSIVE_DIR[edge];
  const out: ProgressiveBlurLayer[] = [];
  for (let i = 0; i < count; i++) {
    const blur = round3(radius / 2 ** (count - 1 - i));
    const startPct = Math.round((i / count) * 100);
    const endPct = Math.round(((i + 1) / count) * 100);
    out.push({
      id: `${edge}-${i}`,
      blur,
      backdropFilter: `blur(${blur}px)`,
      maskImage: `linear-gradient(${dir}, oklch(0 0 0 / 0) ${startPct}%, oklch(0 0 0) ${endPct}%)`,
    });
  }
  return out;
}

export type EdgeFadeOptions = {
  /** Scroll/overflow axis along which edges fade (default `"horizontal"`). */
  axis?: "horizontal" | "vertical";
  /** Which edges fade out: `"both"` (default), `"start"`, or `"end"`. */
  edges?: "both" | "start" | "end";
  /** Fade distance from each active edge as a CSS length or percentage (default `"10%"`). */
  size?: string;
};

/**
 * Generates an OKLCH alpha `maskImage` gradient that smoothly fades overflowing content at its start/end edges (for
 * horizontal tab/chip strips, long single-line breadcrumbs, or scrollable lists). Ignored on GPUI without hurting
 * readability.
 */
export function resolveEdgeFadeMask(options: EdgeFadeOptions = {}): string {
  const axis = options.axis ?? "horizontal";
  const edges = options.edges ?? "both";
  const size = options.size ?? "10%";
  const dir = axis === "vertical" ? "180deg" : "90deg";
  const clear = "oklch(0 0 0 / 0)";
  const solid = "oklch(0 0 0)";
  if (edges === "start") {
    return `linear-gradient(${dir}, ${clear} 0%, ${solid} ${size}, ${solid} 100%)`;
  }
  if (edges === "end") {
    return `linear-gradient(${dir}, ${solid} 0%, ${solid} calc(100% - ${size}), ${clear} 100%)`;
  }
  return `linear-gradient(${dir}, ${clear} 0%, ${solid} ${size}, ${solid} calc(100% - ${size}), ${clear} 100%)`;
}
