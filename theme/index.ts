// xshell-ui/theme: the theme file format, resolution, the import checks and the built-in themes.
// Applying a theme at run time is ui's (`applyTheme` from xshell-ui), which hands the result to NSH.

export type { ResolvedControls } from "./base";
export { APPLE, BUILT_INS, CHOOSABLE, defaultTheme, INK, MATERIAL, SHELL_UI, WINUI } from "./builtins";
export { contrast, parseColor, type Rgba } from "./color";
export {
  type AppearanceValue,
  type ChoiceControls,
  COMPONENT_OVERRIDES,
  type ControlFaces,
  type ControlsSettings,
  type CssVarSection,
  type CssVars,
  type EnterPreset,
  type FaceRecipe,
  type InteractiveFace,
  LAYERS,
  type Layer,
  type LayerSettings,
  type Material,
  MATERIALS,
  type Motion,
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
  DEFAULT_LAYER_CLARITY,
  GLASS_CLARITIES,
  type GlassClarity,
  type GlassClaritySpec,
  type GlassHost,
  type GlassPath,
  glassPath,
  IOS_BLUR_FULL_RADIUS,
  type IosGlassMaterial,
  type MacOsGlassMaterial,
  type PlatformBackdropSpec,
  resolveBlurFilter,
  resolvePlatformBackdrop,
  type SurfaceHost,
  type SurfaceSlot,
} from "./material";
export { type Accent, type Appearance, type ResolvedTheme, type ResolveOptions, resolveTheme } from "./resolve";
export { type Finding, knownToken, type ValidationResult, validateTheme } from "./validate";
