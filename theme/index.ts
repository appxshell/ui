// xshell-ui/theme: the theme file format, resolution, the import checks and the built-in themes.
// Applying a theme at run time is ui's (`applyTheme` from xshell-ui), which hands the result to NSH.

export { APPLE, BUILT_INS, CHOOSABLE, defaultTheme, INK, SHELL_UI } from "./builtins";
export { contrast, parseColor, type Rgba } from "./color";
export {
  COMPONENT_OVERRIDES,
  type CssVarSection,
  type CssVars,
  LAYERS,
  type Layer,
  type LayerSettings,
  type Material,
  MATERIALS,
  type Motion,
  REQUIRED_COLORS,
  SPEC_VERSION,
  type Spring,
  type ThemeFile,
  type UiSection,
} from "./format";
export { type GlassHost, type GlassPath, glassPath } from "./material";
export { type Accent, type Appearance, type ResolvedTheme, type ResolveOptions, resolveTheme } from "./resolve";
export { type Finding, knownToken, type ValidationResult, validateTheme } from "./validate";
