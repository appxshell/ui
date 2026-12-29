// xshell-ui/theme: the theme file format, resolution, the import checks and the built-in themes.
// Applying a theme at run time is ui's (`applyTheme` from xshell-ui), which hands the result to NSH.

export type { ResolvedControls } from "./base";
export { APPLE, BUILT_INS, CHOOSABLE, defaultTheme, INK, MATERIAL, SHELL_UI, WINUI } from "./builtins";
export { contrast, parseColor, type Rgba } from "./color";
export {
  type AppearanceValue,
  type ChoiceControls,
  type ColorFinish,
  type GlassFills,
  COMPONENT_OVERRIDES,
  type ControlFaces,
  type ControlFinishes,
  type ControlsSettings,
  type CssVarSection,
  type CssVars,
  type EnterPreset,
  type FaceRecipe,
  type InteractiveFace,
  LAYERS,
  type Layer,
  type LayerSettings,
  type Motion,
  type PartFinish,
  REQUIRED_COLORS,
  type SliderControls,
  SPEC_VERSION,
  type Spring,
  type SwitchControls,
  type SwitchSizeTuple,
  type ThemeFile,
  type UiSection,
  WINDOW_BACKDROPS,
  type WindowBackdrop,
  type WindowSettings,
} from "./format";
export {
  type EdgeFadeOptions,
  PROGRESSIVE_BLUR_LAYERS,
  type ProgressiveBlurEdge,
  type ProgressiveBlurLayer,
  resolveEdgeFadeMask,
  resolveProgressiveBlurLayers,
} from "./edge-mask";
export {
  BASE_MATERIALS,
  type BaseMaterial,
  DEFAULT_LAYER_MATERIAL,
  DERIVED_MATERIAL_RECIPES,
  DERIVED_MATERIALS,
  type DerivedGlassFace,
  type DerivedMaterial,
  type DerivedMaterialRecipe,
  type GlassTransferModel,
  IOS_BACKDROP_MATERIALS,
  IOS_BLUR_FULL_RADIUS,
  type IosBackdropMaterial,
  isBaseMaterial,
  type Material,
  MATERIALS,
  MACOS_BACKDROP_MATERIALS,
  type MacOsBackdropMaterial,
  MATERIAL_INTENSITIES,
  MATERIAL_INTENSITY_FACTOR,
  MATERIAL_PRESETS,
  MATERIAL_REGISTRY,
  type MaterialBackend,
  type MaterialIntensity,
  type MaterialPath,
  type MaterialPreset,
  type MaterialSpec,
  RIM_MODES,
  type RimMode,
  type SurfaceHost,
  type MaterialIntensityValue,
  type SurfaceSlot,
} from "./material";
export {
  type MaterialHost,
  type PlatformBackdropSpec,
  resolveMaterialPath,
  resolvePlatformBackdrop,
  supportsCssBlur,
  supportsNativeGlass,
} from "./material-backend";
export {
  type CssMaterialStyle,
  resolveCssBackdropFilter,
  resolveCssBlurRadius,
  resolveCssMaterialStyle,
} from "./material-css";
export {
  glassVeil,
  liquidGlassBlur,
  materialIntensityFactor,
  resolveBlurKernel,
  resolveGlassTransfer,
  resolveMaterialIntensity,
  withBlur,
} from "./material-optics";
export { type Accent, type Appearance, type ResolvedTheme, type ResolveOptions, resolveTheme } from "./resolve";
export { type Finding, knownToken, type ValidationResult, validateTheme } from "./validate";
