// The material system (decisions 0012 and 0013), drawn on native, WGSL shader, CSS or solid backends (decision 0010):
//
// - Base materials (`glass`, `glass-clear`) are the two calibrated Liquid Glass bodies. The user's intensity moves them.
// - Derived materials (`mist` to `mica`, decisions 0013 and 0014) are backgrounds built on `glass` at 50% intensity, and get
//   thinner and thicker along with it. Adding one is a name in `DERIVED_MATERIALS` and an entry in
//   `DERIVED_MATERIAL_RECIPES`.
//
// All of them are pure view-level materials: they float over in-app content and need no OS desktop wallpaper hooks.

/** The five stacking layers, bottom to top. The order is fixed and is not a token. */
export const LAYERS = ["base", "content", "chrome", "modal", "float"] as const;
export type Layer = (typeof LAYERS)[number];

/** The two adjustable base materials: `glass-clear` (crystal) and `glass` (frosted). The set is closed. */
export const BASE_MATERIALS = ["glass-clear", "glass"] as const;
export type BaseMaterial = (typeof BASE_MATERIALS)[number];

/**
 * Named materials built on `glass`. They follow the intensity and keep their own color. In order from the one that lets
 * the most through to the nearly opaque one (decision 0019).
 */
export const DERIVED_MATERIALS = ["mist", "frost", "pearl", "acrylic", "linen", "mica"] as const;
export type DerivedMaterial = (typeof DERIVED_MATERIALS)[number];

/** Every named translucent material: the base materials, then the derived ones. */
export const MATERIAL_PRESETS = [...BASE_MATERIALS, ...DERIVED_MATERIALS] as const;
export type MaterialPreset = BaseMaterial | DerivedMaterial;

/** Whether `preset` is one of the two base materials. */
export function isBaseMaterial(preset: Material): preset is BaseMaterial {
  return preset === "glass" || preset === "glass-clear";
}

/** All valid values for a layer's `material` field or a `Panel` (`"none"` = opaque solid). */
export const MATERIALS = ["none", ...MATERIAL_PRESETS] as const;
export type Material = (typeof MATERIALS)[number];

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

/** Explicit or automatic rendering backend selector of `Preferences.material.backend` and `<MaterialScope backend>`. */
export type MaterialBackend = "auto" | Exclude<MaterialPath, "solid">;

/**
 * Physical face-transfer and specular glint parameters of every material, fitted to Apple's iOS/macOS 26/27
 * color-transfer pipeline (separate luminance S-curve lift + independent chroma gain + chromatic super-SDR glint +
 * orthogonal dark contour).
 */
export type GlassTransferModel = {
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
export type SurfaceSlot = "menu" | "popover" | "tooltip" | "sheet" | "toast";

/** Cross-platform optical recipe for one named material preset across Native, WGSL, and CSS backends. */
export type MaterialSpec = {
  /** Blur radius in points for WGSL shader and non-iOS CSS `backdropFilter`. */
  readonly blur: number;
  /** Saturation multiplier of the CSS blur in light appearance. */
  readonly lightSat: number;
  /** Saturation multiplier of the CSS blur in dark appearance (capped to prevent neon bleed). */
  readonly darkSat: number;
  /** Brightness gain multiplier of the CSS blur in dark appearance (Glisse ~1.1 prevents dark glass from looking muddy). */
  readonly darkGain: number;
  /** Multiplier applied to `glass-tint` alpha channel. */
  readonly tintScale: number;
  /** Bevel band width in points driving the quarter-circle bezel refraction & 3D normal slope (0 = flat). */
  readonly bevel: number;
  /** Quarter-circle bezel lens inward sampling distance at the edge in points (`refract * (1 - sqrt((2 - x) * x))`). */
  readonly refract: number;
  /** Chromatic RGB wavelength split ratio along the refraction vector (0..1; Liquid Glass ~0.18..0.28). */
  readonly dispersion: number;
  /** Edge lighting geometry: `"diagonal"` (45° upper-left + lower-right echo) or `"along"` (top/bottom horizontal). */
  readonly rimMode: RimMode;
  /** Specular rim intensity (0..1.5; automatically softened by 0.44× in dark mode). */
  readonly rimShine: number;
  /** Fine film-grain noise amplitude in WGSL (0..0.2; WinUI Acrylic ~0.024, Mica ~0.012). */
  readonly noise: number;
  /** Backdrop brightness multiplier in CSS (`< 1` dims bright content beneath HUD surfaces; 1 = neutral). */
  readonly dim: number;
  /** Draw with WGSL even where the system has a material for the preset (default `false`: the system comes first). */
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
  modal: "frost",
  float: "glass",
};

/** The two base materials at 50% intensity, calibrated against native captures. `resolveMaterialIntensity()` moves them. */
const BASE_MATERIAL_SPECS: Record<BaseMaterial, MaterialSpec> = {
  "glass-clear": {
    blur: 2.35,
    lightSat: 1.06,
    darkSat: 1.06,
    darkGain: 1.0,
    tintScale: 0.126,
    bevel: 21,
    refract: 38,
    dispersion: 0.004,
    rimMode: "diagonal",
    rimShine: 0.6,
    noise: 0.0015,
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
    dispersion: 0.002,
    rimMode: "diagonal",
    rimShine: 0.6,
    noise: 0.003,
    dim: 1,
    preferShader: false,
    nativeGlass: "regular",
    iosMaterial: "regular",
    iosBlurRadius: 30,
    macosMaterial: "popover",
    windowsBlur: true,
  },
};

/** How a derived material draws its face in one appearance, at 50% intensity. */
export type DerivedGlassFace = {
  /** Shader luminance and chroma transfer. */
  readonly transfer: GlassTransferModel;
  /** CSS backdrop: fill over the blur, an `oklch()` color with alpha. */
  readonly cssFill: string;
  /** The system material this face copies, where the platform has one. Native draws that material as it is. */
  readonly system?: { readonly macos?: MacOsBackdropMaterial; readonly ios?: IosBackdropMaterial };
  /**
   * Native in macOS where `system` names no material: `fill`, an `oklch()` color with alpha, over the blur of a system
   * material. It holds a tone that tinted glass cannot. A material uses the same system material in both appearances.
   */
  readonly macosFill?: { readonly material: MacOsBackdropMaterial; readonly fill: string };
  /** Native where the platform has neither: tint over the system's `glassEffect`, an `oklch()` color with alpha. */
  readonly nativeTint: string;
};

/** Everything that sets one derived material apart from `glass`, at 50% intensity. */
export type DerivedMaterialRecipe = {
  /** The values that replace those of `glass`. */
  readonly spec: Partial<MaterialSpec>;
  /** Glass face per appearance. */
  readonly face: { readonly light: DerivedGlassFace; readonly dark: DerivedGlassFace };
};

const DERIVED_LIGHT_TRANSFER = {
  dense: 0,
  fold: 1,
  glintDirection: 1,
  glintLuminance: 1.6,
  glintFaceGain: 0,
  glintVibrancy: 2.85,
  contourStrength: 0.54,
  contourDirectionality: 0.48,
} as const;

const DERIVED_DARK_TRANSFER = {
  dense: 0,
  fold: 1,
  glintDirection: 1,
  glintLuminance: 1.5,
  glintFaceGain: 0,
  glintVibrancy: 1.15,
  contourDirectionality: 0.88,
} as const;

/**
 * The derived materials, in the order of `DERIVED_MATERIALS` (decisions 0013 and 0014). Each entry holds what sets the
 * material apart from `glass` at 50% intensity and can be tuned alone; `seeThrough()` thins and thickens all of them.
 * The tone of an entry is its face over a plain page: `emissionRgb` plus what `transmittance` lets through, with
 * `cssFill` landing on the same color. `acrylic` and `mica` keep the tones of Windows (decision 0014).
 *
 * A face with a `system` material copies it: `emissionRgb` is that material over black, `transmittance` what it gains
 * over white, `chromaGain` its span over blue, measured on macOS 27 and in the iOS 26 simulator. Where macOS and iOS
 * both have one, the numbers are those of macOS. The other faces fill the gaps in the scale: a macOS window draws them
 * with CSS (decisions 0014 and 0018), and iOS, Android and popups as `glassEffect` under `nativeTint`, or with
 * `macosFill`. Those tints were set on captures with the system's glass at 50%, in an active macOS window or in the iOS
 * 26 simulator. The system pulls dark gray tints down, so they are lighter than the face they draw.
 *
 * Every face is a neutral gray: color comes from the backdrop, or from the `tint` a caller passes.
 */
export const DERIVED_MATERIAL_RECIPES: Record<DerivedMaterial, DerivedMaterialRecipe> = {
  // Mist: thin fog for bars that lets color through. macOS `popover` and iOS `thin`.
  mist: {
    spec: {
      blur: 30,
      lightSat: 1.44,
      darkSat: 1.46,
      tintScale: 0.52,
      bevel: 0,
      refract: 0,
      dispersion: 0,
      rimMode: "along",
      rimShine: 0.42,
      noise: 0.003,
      iosMaterial: "thin",
      iosBlurRadius: 30,
      macosMaterial: "popover",
    },
    face: {
      light: {
        transfer: {
          ...DERIVED_LIGHT_TRANSFER,
          emissionRgb: [0.612, 0.612, 0.612],
          transmittance: 0.314,
          lumaLift: 0,
          chromaGain: 0.355,
          contourStrength: 0,
          bevelShadowStrength: 0,
        },
        cssFill: "oklch(0.907 0 0 / 0.66)",
        system: { macos: "popover", ios: "thin" },
        nativeTint: "oklch(0.62 0 0 / 0.14)",
      },
      dark: {
        transfer: {
          ...DERIVED_DARK_TRANSFER,
          emissionRgb: [0.129, 0.129, 0.129],
          transmittance: 0.392,
          lumaLift: 0,
          chromaGain: 0.573,
          contourStrength: 0.42,
          bevelShadowStrength: 0,
        },
        cssFill: "oklch(0.333 0 0 / 0.608)",
        system: { macos: "popover", ios: "thin" },
        nativeTint: "oklch(0.36 0 0 / 0.7)",
      },
    },
  },
  // Frost: dense, for modals. macOS `titlebar`; light is iOS `thick`.
  frost: {
    spec: {
      blur: 30,
      lightSat: 1.04,
      darkSat: 1.03,
      tintScale: 0.68,
      bevel: 0,
      refract: 0,
      dispersion: 0,
      rimMode: "diagonal",
      rimShine: 0.54,
      noise: 0.004,
      iosMaterial: "thick",
      iosBlurRadius: 26,
      macosMaterial: "titlebar",
    },
    face: {
      light: {
        transfer: {
          ...DERIVED_LIGHT_TRANSFER,
          emissionRgb: [0.8, 0.8, 0.8],
          transmittance: 0.169,
          lumaLift: 0,
          chromaGain: 0.175,
          contourStrength: 0,
          bevelShadowStrength: 0.062,
        },
        cssFill: "oklch(0.973 0 0 / 0.808)",
        system: { macos: "titlebar", ios: "thick" },
        nativeTint: "oklch(0.815 0 0 / 0.2)",
      },
      dark: {
        transfer: {
          ...DERIVED_DARK_TRANSFER,
          emissionRgb: [0.202, 0.202, 0.202],
          transmittance: 0.21,
          lumaLift: 0,
          chromaGain: 0.216,
          contourStrength: 0.48,
          bevelShadowStrength: 0.025,
        },
        cssFill: "oklch(0.368 0 0 / 0.812)",
        system: { macos: "titlebar" },
        nativeTint: "oklch(0.443 0 0 / 0.45)",
      },
    },
  },
  // Pearl: the brightest one in light appearance. macOS `headerView`. A soft sheen runs across its rim.
  pearl: {
    spec: {
      blur: 30,
      lightSat: 1,
      darkSat: 1.2,
      tintScale: 0.68,
      bevel: 0,
      refract: 0,
      dispersion: 0,
      rimMode: "diagonal",
      rimShine: 0.72,
      noise: 0.004,
      iosMaterial: "thick",
      iosBlurRadius: 30,
      macosMaterial: "headerView",
    },
    face: {
      light: {
        transfer: {
          ...DERIVED_LIGHT_TRANSFER,
          emissionRgb: [0.824, 0.824, 0.824],
          transmittance: 0.176,
          lumaLift: 0,
          chromaGain: 0.17,
          contourStrength: 0,
          bevelShadowStrength: 0,
        },
        cssFill: "oklch(1 0 0 / 0.802)",
        system: { macos: "headerView" },
        nativeTint: "oklch(0.88 0 0 / 0.4)",
      },
      dark: {
        transfer: {
          ...DERIVED_DARK_TRANSFER,
          emissionRgb: [0.114, 0.114, 0.114],
          transmittance: 0.184,
          lumaLift: 0,
          chromaGain: 0.29,
          contourStrength: 0.28,
          bevelShadowStrength: 0,
        },
        cssFill: "oklch(0.259 0 0 / 0.816)",
        system: { macos: "headerView" },
        nativeTint: "oklch(0.297 0 0 / 0.45)",
      },
    },
  },
  // Windows Acrylic, after the recipe WinUI has drawn since Windows 10 1903 (microsoft-ui-xaml `AcrylicBrush.cpp`): blur 30,
  // a luminosity blend that keeps the hue of the backdrop and gives it the lightness of the tint, a color blend with the
  // tint, then noise 0.02. It has no saturation step. Tint color / tint opacity / luminosity opacity:
  // - Default (menus, flyouts): light #FCFCFC / 0 / 0.85, dark #2C2C2C / 0.15 / 0.96
  // - Base (large surfaces): light #F3F3F3 / 0 / 0.9, dark #202020 / 0.5 / 0.96
  // Both appearances follow Default. So near white, the blend leaves no room for color, and the backdrop shows at 15%.
  // Dark keeps the color and flattens the lightness, which only WGSL can do: one fill, in CSS or over a system material,
  // cannot part color from lightness, so those two are calmer. Native is macOS `titlebar`,
  // which adds no saturation in light, under a thin fill set on captures over neutral and colored pages. Clearer system
  // materials raise the saturation of a pale backdrop, and no filter over a system material can take it back.
  acrylic: {
    spec: {
      blur: 30,
      lightSat: 1,
      darkSat: 2,
      tintScale: 0.64,
      bevel: 0,
      refract: 0,
      dispersion: 0,
      rimMode: "along",
      rimShine: 0.3,
      noise: 0.02,
      iosMaterial: "regular",
      iosBlurRadius: 30,
      macosMaterial: "menu",
    },
    face: {
      light: {
        transfer: {
          ...DERIVED_LIGHT_TRANSFER,
          emissionRgb: [0.85, 0.85, 0.85],
          transmittance: 0.142,
          lumaLift: 0,
          chromaGain: 0.15,
          contourStrength: 0,
          bevelShadowStrength: 0,
        },
        cssFill: "oklch(0.991 0 0 / 0.85)",
        macosFill: { material: "titlebar", fill: "oklch(1 0 0 / 0.25)" },
        nativeTint: "oklch(0.855 0 0 / 0.26)",
      },
      dark: {
        transfer: {
          ...DERIVED_DARK_TRANSFER,
          emissionRgb: [0.186, 0.186, 0.186],
          transmittance: 0.045,
          lumaLift: 0,
          chromaGain: 0.64,
          contourStrength: 0.28,
          bevelShadowStrength: 0,
        },
        cssFill: "oklch(0.31 0 0 / 0.86)",
        macosFill: { material: "titlebar", fill: "oklch(0.145 0 0 / 0.26)" },
        nativeTint: "oklch(0.4 0 0 / 0.6)",
      },
    },
  },
  // Linen: a plain off-white cloth, nearly opaque. macOS `sidebar`.
  linen: {
    spec: {
      blur: 30,
      lightSat: 1.45,
      darkSat: 1.47,
      tintScale: 0.55,
      bevel: 0,
      refract: 0,
      dispersion: 0,
      rimMode: "along",
      rimShine: 0.4,
      noise: 0.006,
      iosMaterial: "thick",
      iosBlurRadius: 30,
      macosMaterial: "sidebar",
    },
    face: {
      light: {
        transfer: {
          ...DERIVED_LIGHT_TRANSFER,
          emissionRgb: [0.812, 0.812, 0.812],
          transmittance: 0.082,
          lumaLift: 0,
          chromaGain: 0.095,
          contourStrength: 0,
          bevelShadowStrength: 0,
        },
        cssFill: "oklch(0.911 0 0 / 0.918)",
        system: { macos: "sidebar" },
        nativeTint: "oklch(0.79 0 0 / 0.4)",
      },
      dark: {
        transfer: {
          ...DERIVED_DARK_TRANSFER,
          emissionRgb: [0.157, 0.157, 0.157],
          transmittance: 0.2,
          lumaLift: 0,
          chromaGain: 0.295,
          contourStrength: 0.28,
          bevelShadowStrength: 0,
        },
        cssFill: "oklch(0.317 0 0 / 0.8)",
        system: { macos: "sidebar" },
        nativeTint: "oklch(0.4 0 0 / 0.7)",
      },
    },
  },
  // Windows Mica: nearly opaque, with only a wide wash of the backdrop. WinUI (`MicaController.h`) takes a wallpaper the
  // system has already blurred, so it has no blur radius or noise of its own; blur and noise here are ui's. Its tint color /
  // tint opacity / luminosity opacity: light #F3F3F3 / 0.5 / 1, dark #202020 / 0.8 / 1. A luminosity opacity of 1
  // drops the lightness of the backdrop, so only a trace of its color is left.
  mica: {
    spec: {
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
      noise: 0.012,
      iosMaterial: "thick",
      iosBlurRadius: 30,
      macosMaterial: "underWindowBackground",
      windowsBlur: false,
    },
    face: {
      light: {
        transfer: {
          ...DERIVED_LIGHT_TRANSFER,
          emissionRgb: [0.937, 0.937, 0.937],
          transmittance: 0.025,
          lumaLift: 0,
          chromaGain: 0.07,
          contourStrength: 0,
          bevelShadowStrength: 0,
        },
        cssFill: "oklch(0.965 0 0 / 0.95)",
        macosFill: { material: "headerView", fill: "oklch(0.965 0 0 / 0.85)" },
        nativeTint: "oklch(0.8 0 0 / 0.5)",
      },
      dark: {
        transfer: {
          ...DERIVED_DARK_TRANSFER,
          emissionRgb: [0.13, 0.13, 0.13],
          transmittance: 0.02,
          lumaLift: 0,
          chromaGain: 0.2,
          contourStrength: 0.28,
          bevelShadowStrength: 0,
        },
        cssFill: "oklch(0.243 0 0 / 0.94)",
        macosFill: { material: "headerView", fill: "oklch(0.243 0 0 / 0.85)" },
        nativeTint: "oklch(0.297 0 0 / 0.65)",
      },
    },
  },
};

const derivedSpec = (name: DerivedMaterial): MaterialSpec => ({
  ...BASE_MATERIAL_SPECS.glass,
  ...DERIVED_MATERIAL_RECIPES[name].spec,
});

/** Resolved parameters of every named material. Themes may override them via `ui.controls.materials`. */
export const MATERIAL_REGISTRY: Record<MaterialPreset, MaterialSpec> = {
  ...BASE_MATERIAL_SPECS,
  mist: derivedSpec("mist"),
  frost: derivedSpec("frost"),
  pearl: derivedSpec("pearl"),
  acrylic: derivedSpec("acrylic"),
  linen: derivedSpec("linen"),
  mica: derivedSpec("mica"),
};
