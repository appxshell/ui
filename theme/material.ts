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
 * Named materials built on `glass`. They follow the intensity and keep their own color. Six known looks in pairs: gray
 * (`mist`, `linen`), white (`frost`, `pearl`) and Windows (`acrylic`, `mica`).
 */
export const DERIVED_MATERIALS = ["mist", "linen", "frost", "pearl", "acrylic", "mica"] as const;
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
 * Physical face-transfer and specular glint parameters for Liquid Glass presets (`glass-clear`, `glass`, `mist`,
 * `frost`), fitted to Apple's iOS/macOS 26/27 color-transfer pipeline (separate luminance S-curve lift + independent
 * chroma gain + chromatic super-SDR glint + orthogonal dark contour).
 */
export type GlassTransferModel = {
  /** Whether the luminance/chroma transfer model applies (`false` for a derived material without a `face`). */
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
  /** Glass face per appearance. Without one it draws through the Fluent luminosity and HUD dimming pipeline. */
  readonly face?: { readonly light: DerivedGlassFace; readonly dark: DerivedGlassFace };
};

const DERIVED_LIGHT_TRANSFER = {
  enabled: true,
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
  enabled: true,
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
 * with WGSL or CSS (decision 0014), and iOS, Android and popups as `glassEffect` under `nativeTint`, or with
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
      innerShade: 0,
      noise: 0.003,
      luminosity: 0.1,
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
      innerShade: 0,
      noise: 0.006,
      luminosity: 0.2,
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
      innerShade: 0.036,
      noise: 0.004,
      luminosity: 0.14,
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
      innerShade: 0,
      noise: 0.004,
      luminosity: 0.14,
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
      innerShade: 0,
      noise: 0.02,
      luminosity: 0.85,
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
      innerShade: 0,
      noise: 0.012,
      luminosity: 0.55,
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
  linen: derivedSpec("linen"),
  frost: derivedSpec("frost"),
  pearl: derivedSpec("pearl"),
  acrylic: derivedSpec("acrylic"),
  mica: derivedSpec("mica"),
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
const derivedCoreWeight = (intensity: MaterialIntensityValue | undefined) =>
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

/** Neutral transfer of the materials without a glass face, which use the Fluent luminosity and HUD dimming pipeline. */
const noGlassTransfer = (dark: boolean): GlassTransferModel => ({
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
});

/**
 * Computes the Apple iOS/macOS 26/27 luminance/chroma face-transfer model and specular glint target. The base materials
 * run through their native captures along `intensity`; a derived material takes the face of its recipe, or `enabled:
 * false` when it has none, and scales what shows through with `seeThrough()`.
 */
export function resolveGlassTransfer(
  preset: MaterialPreset,
  dark: boolean,
  intensity?: MaterialIntensityValue,
): GlassTransferModel {
  const s = materialIntensityFactor(intensity);
  if (!isBaseMaterial(preset)) {
    const face = DERIVED_MATERIAL_RECIPES[preset].face?.[dark ? "dark" : "light"].transfer;
    if (!face) return noGlassTransfer(dark);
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
      enabled: true,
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
      enabled: true,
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
    enabled: true,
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
    innerShade: round3(Math.min(0.4, spec.innerShade * innerShadeScale)),
    noise: round3(Math.min(0.06, spec.noise)),
    luminosity: round3(Math.min(0.85, spec.luminosity * (t < 0.5 ? 0.6 + 0.4 * low : 1 + 0.6 * high))),
    iosMaterial,
    iosBlurRadius,
  };
}

/** The spec with another blur radius in points (`0..60`), as the `blur` of a `Bar` or `Panel` asks for. */
export function withBlur(spec: MaterialSpec, blur: number): MaterialSpec {
  const radius = Math.min(60, Math.max(0, blur));
  return { ...spec, blur: round3(radius), iosBlurRadius: Math.round(Math.min(IOS_BLUR_FULL_RADIUS, radius)) };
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
  /** The app's high contrast preference; NSH reports no system setting. */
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
function hasPlatformBackdrop(os: string, spec: MaterialSpec, host: SurfaceHost = "view"): boolean {
  if (os === "macos" || os === "ios") return true;
  return os === "windows" && host === "popup" && spec.windowsBlur;
}

/**
 * Resolves the effective rendering backend (`native`, `shader`, `css`, or `solid`) for one named material preset on the
 * current host.
 *
 * - Terminals and high contrast always degrade to `"solid"`.
 * - Explicit `backend` values select that backend when supported (`"native"` covers both Liquid Glass `glassEffect` and
 *   semantic OS backdrops like `NSVisualEffectView` / `UIBlurEffect` / Windows popup blur; `"css"` always renders pure
 *   cross-platform `backdropFilter` without platform backdrop hijacking).
 * - `"auto"` routes by material optics:
 *
 *   1. The system first: native glass, or the system material a derived face copies (`systemMaterial`). A theme can set
 *      `preferShader: true` in `ui.controls.materials` to put WGSL before it;
 *   2. In a macOS window a derived face without a system material goes to WGSL, then CSS (decision 0014);
 *   3. Where the system has neither: WGSL in a window, then the platform's nearest backdrop, then CSS -> solid.
 *
 * On native, a derived face draws its `system` material where the platform has one, then its `macosFill` in macOS, and
 * tinted `glassEffect` otherwise.
 */
export function resolveMaterialPath(
  preset: MaterialPreset,
  host: MaterialHost,
  options: {
    backend?: MaterialBackend;
    allowShader?: boolean;
    hostKind?: SurfaceHost;
    spec?: MaterialSpec;
    /** Whether the platform has the system material this face copies, which needs no Liquid Glass. */
    systemMaterial?: boolean;
  } = {},
): MaterialPath {
  const { backend = "auto", allowShader = true, hostKind = "view", spec = MATERIAL_REGISTRY[preset] } = options;
  if (host.idiom === "terminal" || host.contrastHigh) return "solid";

  const canNativeGlass = spec.nativeGlass !== "none" && supportsNativeGlass(host);
  const canPlatformBackdrop = hasPlatformBackdrop(host.os, spec, hostKind);
  const canNative = canNativeGlass || canPlatformBackdrop;
  const canShader = host.shaders && allowShader;
  const canCss = supportsCssBlur(host);

  if (backend === "native") return canNative ? "native" : canCss ? "css" : "solid";
  if (backend === "shader") return canShader ? "shader" : canCss ? "css" : "solid";
  if (backend === "css") return canCss ? "css" : "solid";

  if (spec.preferShader && canShader) return "shader";
  // Tinted system glass cannot hold a tone there: AppKit keeps only the alpha of the tint in a window without focus.
  if (
    canNativeGlass &&
    host.os === "macos" &&
    hostKind === "view" &&
    !isBaseMaterial(preset) &&
    !options.systemMaterial
  )
    return canShader ? "shader" : "css";
  if (canNativeGlass || (options.systemMaterial && canPlatformBackdrop)) return "native";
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
 * Pure platform backdrop selector for the CSS/platform blur backend. A derived face's `system` material wins over the
 * slot's and the preset's:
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
  system?: DerivedGlassFace["system"],
): PlatformBackdropSpec {
  if (os === "ios") {
    return { ios: { backdropMaterial: system?.ios ?? spec.iosMaterial } };
  }
  if (os === "macos") {
    const material = system?.macos ?? macosMaterialFor(spec, slot);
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
  const backdropFilter = resolveCssBackdropFilter(spec, sat, gain, lerp(contrast, 1, dense), cssBlur);
  // AppKit blurs a downsampled backdrop, so even a tiny radius looks soft. Toward 0% the blur layers fade out instead,
  // and the untouched backdrop shows through as it does behind native glass.
  const reach = Math.min(1, s / 0.5);
  const blurAlpha =
    dense > 0 ? 1 - kernel.sharpWeight * dense : isClear ? lerp(0.25, 1, reach) : 1 - derivedCoreWeight(intensity);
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
