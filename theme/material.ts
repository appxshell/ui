// Unified cross-platform material registry (decision 0010):
//
// Defines the 7 named optical material presets (`MaterialPreset`) shared across themes, `<Surface>`,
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

/** Full declarative material configuration shared across `<Surface>`, `<Button>`, overlays, and preferences. */
export type MaterialOptions = MaterialOpticsOverride & {
  /**
   * Physical material preset (`"glass"`, `"glass-clear"`, `"mist"`, `"frosted"`, `"acrylic"`, `"smoked"`, `"mica"`, or
   * `"none"`).
   */
  kind?: Material;
  /** Optical clarity (`"regular"` frosted vs `"clear"` crystal; inherits global preference when omitted). */
  clarity?: MaterialClarity;
  /** Optical thickness tier (`"ultraThin" | "thin" | "regular" | "thick"`) or `0..1` value (inherits global preference). */
  intensity?: SurfaceIntensity;
  /** Explicit OKLCH tint override (`null` restores untinted system glass). */
  tint?: string | null;
  /** Rendering backend override (`"auto" | "native" | "shader" | "css" | "solid"`; inherits global preference). */
  backend?: MaterialBackend;
};

/**
 * Unified `material` prop accepted by `<Surface>`, `<Button>`, `<IconButton>`, and future material-enabled components:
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
  readonly intensity?: SurfaceIntensity;
  readonly tint?: string | null;
  readonly backend?: MaterialBackend;
  readonly optics?: MaterialOpticsOverride;
};

/** Discrete thickness tiers aligned with Apple `UIBlurEffect.Style` / SwiftUI `Material`. */
export const MATERIAL_INTENSITIES = ["ultraThin", "thin", "regular", "thick"] as const;
export type MaterialIntensity = (typeof MATERIAL_INTENSITIES)[number];

/**
 * Surface material intensity: a named thickness tier (`"ultraThin" | "thin" | "regular" | "thick"`) or normalized
 * `0..1` value (`0` = airiest clarity, `0.5` = balanced, `1` = densest frost).
 */
export type SurfaceIntensity = MaterialIntensity | number;

/** Canonical normalized `0..1` optical intensity for each named thickness tier. */
export const MATERIAL_INTENSITY_FACTOR: Record<MaterialIntensity, number> = {
  ultraThin: 0.15,
  thin: 0.35,
  regular: 0.5,
  thick: 0.85,
};

/** Effective rendering backend chosen for a material on the active host. */
export type MaterialPath = "native" | "shader" | "css" | "solid";

/** Explicit or automatic rendering backend selector for `<Surface backend={...}>` and Material Lab comparisons. */
export type MaterialBackend = "auto" | MaterialPath;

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
  /**
   * Solid-alpha OKLCH mask applied on iOS / macOS so NSH's `backdropFilter` draws an exact-radius pure Gaussian blur
   * without Apple's tinted system vibrancy layer.
   */
  readonly maskImage?: string;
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
  /** Quarter-circle bezel optical lens pull at the edge in points (`refract * (1 - sqrt((2 - x) * x))`). */
  readonly refract: number;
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
    blur: 4,
    lightSat: 1.24,
    darkSat: 1.26,
    darkGain: 1.08,
    tintScale: 0.24,
    bevel: 15,
    refract: 7.5,
    dispersion: 0.012,
    rimMode: "diagonal",
    rimShine: 0.46,
    innerShade: 0.14,
    noise: 0.006,
    luminosity: 0.04,
    dim: 1,
    preferShader: false,
    nativeGlass: "clear",
    iosMaterial: "ultraThin",
    iosBlurRadius: 22,
    macosMaterial: "popover",
    windowsBlur: true,
  },
  glass: {
    blur: 11.5,
    lightSat: 1.34,
    darkSat: 1.32,
    darkGain: 1.08,
    tintScale: 0.56,
    bevel: 14,
    refract: 4.8,
    dispersion: 0.008,
    rimMode: "diagonal",
    rimShine: 0.42,
    innerShade: 0.12,
    noise: 0.01,
    luminosity: 0.1,
    dim: 1,
    preferShader: false,
    nativeGlass: "regular",
    iosMaterial: "regular",
    iosBlurRadius: 30,
    macosMaterial: "popover",
    windowsBlur: true,
  },
  mist: {
    blur: 18,
    lightSat: 1.32,
    darkSat: 1.3,
    darkGain: 1.07,
    tintScale: 0.56,
    bevel: 0,
    refract: 0,
    dispersion: 0,
    rimMode: "along",
    rimShine: 0.36,
    innerShade: 0,
    noise: 0.01,
    luminosity: 0.14,
    dim: 1,
    preferShader: false,
    nativeGlass: "regular",
    iosMaterial: "chrome",
    iosBlurRadius: 24,
    macosMaterial: "headerView",
    windowsBlur: true,
  },
  frosted: {
    blur: 22,
    lightSat: 1.36,
    darkSat: 1.34,
    darkGain: 1.08,
    tintScale: 0.68,
    bevel: 10,
    refract: 2,
    dispersion: 0,
    rimMode: "diagonal",
    rimShine: 0.38,
    innerShade: 0.12,
    noise: 0.014,
    luminosity: 0.18,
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

/** Resolves a `SurfaceIntensity` tier or normalized numeric value (`0..1`) into a clamped `0..1` optical position. */
export function materialIntensityFactor(intensity: SurfaceIntensity | undefined): number {
  if (intensity === undefined) return MATERIAL_INTENSITY_FACTOR.regular;
  if (typeof intensity === "number") {
    return Number.isFinite(intensity) ? round3(Math.min(1, Math.max(0, intensity))) : MATERIAL_INTENSITY_FACTOR.regular;
  }
  return MATERIAL_INTENSITY_FACTOR[intensity];
}

/**
 * Scales a `MaterialSpec` uniformly across WGSL, CSS, and iOS `UIBlurEffect` along the normalized `0..1` intensity
 * scale (`0` = airiest clarity, `0.5` = preset midpoint, `1` = densest frost). Calibrated against macOS 26 Liquid Glass
 * (`clear` and `regular`) across its lowest, mid, and highest system settings.
 */
export function resolveMaterialIntensity(spec: MaterialSpec, intensity: SurfaceIntensity | undefined): MaterialSpec {
  if (intensity === undefined || intensity === "regular") return spec;
  const t = materialIntensityFactor(intensity);
  const low = Math.min(1, t / 0.5);
  const high = Math.min(1, Math.max(0, (t - 0.5) / 0.5));
  // Calibrated against macOS 26 Liquid Glass across 0% (crisp), 50% (balanced midpoint), and 100% (heavy frost).
  const minBlur = spec.nativeGlass === "clear" ? 1.26 : Math.max(4.2, spec.blur * 0.36);
  const maxBlur = Math.max(20, spec.blur * 1.9);
  const blur = t < 0.5 ? minBlur + (spec.blur - minBlur) * low * low : spec.blur + (maxBlur - spec.blur) * high * high;
  const highTintBoost = spec.tintScale < 0.35 ? 0.22 : 0.14;
  const lowTintFloor = spec.tintScale < 0.35 ? 0.45 : 0.68;
  const tintScale =
    t < 0.5
      ? spec.tintScale * (lowTintFloor + (1 - lowTintFloor) * low)
      : spec.tintScale + (Math.min(0.92, spec.tintScale + highTintBoost) - spec.tintScale) * high;
  const refractFactor = t <= 0.5 ? 1.5 - 0.5 * low : Math.max(0.3, 1 - 0.7 * high);
  const dispersionFactor = t <= 0.5 ? 1.3 - 0.3 * low : Math.max(0, 1 - 1.5 * high);
  const rimScale = t <= 0.5 ? 0.94 + 0.06 * low : Math.max(0.72, 1 - 0.25 * high);
  const innerShadeScale = t <= 0.5 ? 0.5 + 0.5 * low : 1 + 0.3 * high;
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
    blur: round3(Math.min(60, Math.max(0.4, blur))),
    tintScale: round3(Math.min(0.94, Math.max(0.08, tintScale))),
    refract: round3(Math.min(16, spec.refract * refractFactor)),
    dispersion: round3(spec.dispersion * dispersionFactor),
    rimShine: round3(Math.min(0.8, spec.rimShine * rimScale)),
    innerShade: round3(Math.min(0.4, spec.innerShade * innerShadeScale)),
    noise: round3(Math.min(0.06, spec.noise * (0.6 + 0.9 * t))),
    luminosity: round3(Math.min(0.85, spec.luminosity * (t < 0.5 ? 0.5 + 0.5 * low : 1 + 0.7 * high))),
    iosMaterial,
    iosBlurRadius,
  };
}

/**
 * Normalizes a component's `material?: MaterialProp` alongside its host fallback (`Surface` layer material or control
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
    refract: optics.refract !== undefined ? round3(Math.min(20, Math.max(0, optics.refract))) : next.refract,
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
 * Maps a WGSL Vogel-disk blur radius to its visually equivalent CSS Gaussian `backdropFilter: blur(...)` radius.
 * CoreAnimation/CSS Gaussian blur rises much faster than Vogel-disk blur at small radii, so a smooth power curve keeps
 * airy `clear` 0% at `0.004px` while converging continuously 1:1 at `>= 16px`.
 */
export function resolveCssBlurRadius(blur: number): number {
  if (blur <= 0) return 0;
  if (blur >= 16) return round3(blur);
  return round3(blur * (blur / 16) ** 2.263);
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
): string {
  const cssBlur = resolveCssBlurRadius(spec.blur);
  const parts: string[] = [];
  if (cssBlur > 0) parts.push(`blur(${cssBlur}px)`);
  const g = round3(gain);
  if (Math.abs(g - 1) > 0.005) parts.push(`brightness(${g})`);
  const c = round3(contrast);
  if (Math.abs(c - 1) > 0.005) parts.push(`contrast(${c})`);
  parts.push(`saturate(${Math.round(saturate * 100)}%)`);
  return parts.join(" ");
}

/**
 * Calibrated pure-CSS optical material style (Glisse-inspired 3-layer recipe: `backdropFilter`, directional sheen
 * `backgroundImage`, and multi-layer `boxShadow`) in OKLCH so the CSS fallback maintains crisp glass depth without GPU
 * shaders.
 */
export function resolveCssMaterialStyle(os: string, spec: MaterialSpec, dark: boolean): CssMaterialStyle {
  const sat = dark ? spec.darkSat : spec.lightSat;
  const lightLift = !dark ? 1.04 - 0.03 * Math.min(1, spec.blur / 20) : spec.darkGain;
  const lightContrast = !dark ? 1.02 : 1;
  const gain = lightLift * spec.dim;
  const backdropFilter = resolveCssBackdropFilter(os, spec, sat, gain, lightContrast);
  const maskImage = os === "macos" || os === "ios" ? "linear-gradient(oklch(0 0 0), oklch(0 0 0))" : undefined;
  const shine = Math.min(1.2, Math.max(0.1, spec.rimShine));
  const darkScale = 0.78;

  if (spec.rimMode === "along") {
    const topGrad = round3((dark ? 0.14 : 0.2) * shine);
    const botGrad = round3((dark ? 0.06 : 0.08) * shine);
    const topRim = round3(Math.min(0.56, (dark ? 0.36 : 0.58) * shine + (dark ? 0.12 : 0.14)));
    const botRim = round3(Math.min(0.34, (dark ? 0.16 : 0.26) * shine));
    const backgroundImage = `linear-gradient(180deg, oklch(1 0 0 / ${topGrad}) 0%, oklch(1 0 0 / 0) 28%, oklch(1 0 0 / 0) 82%, oklch(1 0 0 / ${botGrad}) 100%)`;
    const boxShadow = dark
      ? `inset 0 1px 0 oklch(1 0 0 / ${topRim}), inset 0 -0.5px 0 oklch(1 0 0 / ${botRim}), inset 0 0 0 0.5px oklch(1 0 0 / 0.16), 0 0 0 0.5px oklch(0 0 0 / 0.3)`
      : `inset 0 1px 0 oklch(1 0 0 / ${topRim}), inset 0 -1px 0 oklch(1 0 0 / ${botRim}), inset 0 4px 10px oklch(0 0 0 / 0.01), 0 4px 14px oklch(0 0 0 / 0.04)`;
    return { backdropFilter, backgroundImage, boxShadow, ...(maskImage ? { maskImage } : {}) };
  }

  // Clean diagonal 45° glass sheen + crisp white inner rim + soft floating shadow (cool glass depth without harsh outline)
  const keyGrad = round3((dark ? 0.18 : 0.24) * shine);
  const echoGrad = round3((dark ? 0.08 : 0.1) * shine);
  const topRim = round3(Math.min(0.72, (dark ? 0.5 * darkScale : 0.64) * shine + (dark ? 0.14 : 0.22)));
  const botRim = round3(Math.min(0.42, (dark ? 0.28 * darkScale : 0.32) * shine + (dark ? 0.08 : 0.1)));
  const backgroundImage = `linear-gradient(135deg, oklch(1 0 0 / ${keyGrad}) 0%, oklch(1 0 0 / 0) 38%, oklch(1 0 0 / 0) 68%, oklch(1 0 0 / ${echoGrad}) 100%)`;
  const boxShadow = dark
    ? `inset 0 1px 0 oklch(1 0 0 / ${topRim}), inset 0 -0.5px 0 oklch(1 0 0 / ${botRim}), inset 0 0 0 0.75px oklch(1 0 0 / 0.22), 0 0 0 0.5px oklch(0 0 0 / 0.32), 0 8px 24px oklch(0 0 0 / 0.38)`
    : `inset 0 1px 0 oklch(1 0 0 / ${topRim}), inset 0 -0.5px 0 oklch(1 0 0 / ${botRim}), inset 0 0 0 0.75px oklch(1 0 0 / 0.52), 0 6px 18px oklch(0 0 0 / 0.065), 0 1px 3px oklch(0 0 0 / 0.03)`;
  return { backdropFilter, backgroundImage, boxShadow, ...(maskImage ? { maskImage } : {}) };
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
