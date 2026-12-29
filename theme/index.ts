// xshell-ui/theme: the theme file format, resolution, the import checks and the built-in themes.
// Applying a theme at run time is ui's (`applyTheme` from xshell-ui), which hands the result to NSH.

export type { ResolvedControls } from "./base";
export { APPLE, BUILT_INS, defaultTheme, INK, MATERIAL, SHELL_UI, WINUI } from "./builtins";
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
  type Motion,
  REQUIRED_COLORS,
  type SliderControls,
  SPEC_VERSION,
  type Spring,
  type SwitchControls,
  type SwitchSizeTuple,
  type ThemeFile,
  type UiSection,
} from "./format";
export {
  type EdgeFadeOptions,
  type ProgressiveBlurEdge,
  type ProgressiveBlurLayer,
  resolveEdgeFadeMask,
  resolveProgressiveBlurLayers,
} from "./edge-mask";
export { type Accent, type Appearance, type ResolvedTheme, type ResolveOptions, resolveTheme } from "./resolve";
export { type Finding, type ValidationResult, validateTheme } from "./validate";
