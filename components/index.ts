// xshell-ui: all 24 atoms, 6 overlays, motion primitives, window backdrop helpers, and applying a theme.
// Apps import components from here only.

export * from "./badge";
export * from "./bar";
export * from "./button";
export * from "./card";
export * from "./checkbox";
export {
  type AccentPreference,
  activeLocale,
  animateSpring,
  type AppearancePreference,
  type ApplyOptions,
  applyPreferences,
  type ApplyPreferencesOptions,
  applyTheme,
  type ContrastPreference,
  currentDensity,
  currentPreferences,
  type Curve,
  DEFAULT_MATERIAL_PREFERENCES,
  DEFAULT_PREFERENCES,
  type DensityPreference,
  type Duration,
  edgeFadeMask,
  type EdgeFadeOptions,
  effectiveMotionMode,
  haptic,
  type HapticKind,
  hasNativeControlHost,
  isHapticsEnabled,
  isMaterialEnabled,
  loopMotion,
  type Material,
  BASE_MATERIALS,
  type BaseMaterial,
  DEFAULT_GLASS_STYLE,
  DERIVED_MATERIALS,
  type DerivedMaterial,
  GLASS_STYLES,
  type GlassStyle,
  isTintedGlass,
  MATERIAL_INTENSITIES,
  MATERIAL_INTENSITY_FACTOR,
  MATERIAL_PRESETS,
  MATERIAL_REGISTRY,
  type MaterialBackend,
  type MaterialIntensity,
  materialIntensityFactor,
  type MaterialOpticsOverride,
  type MaterialOptions,
  type MaterialPath,
  type MaterialPreferences,
  type MaterialPreset,
  type MaterialProp,
  type MaterialSpec,
  motion,
  type MotionPreference,
  type NativeControlsAdapter,
  type Preferences,
  type PreferencesPatch,
  registerNativeControls,
  resetPreferences,
  resolveCssBlurRadius,
  resolveMaterialIntensity,
  springMotion,
  type SpringRole,
  type SpringSpec,
  springSpec,
  type MaterialIntensityValue,
  TINTED_GLASS,
  type TintedGlass,
  windowBackdrop,
  type WindowMaterial,
  windowProps,
} from "./core";
export * from "./date-time-field";
export * from "./dialog";
export * from "./field";
export * from "./icon";
export * from "./link";
export * from "./list-row";
export * from "./menu";
export * from "./popover";
export * from "./progress";
export * from "./radio";
export * from "./segmented-control";
export * from "./select";
export * from "./separator";
export * from "./sheet";
export * from "./shortcut-input";
export * from "./skeleton";
export * from "./slider";
export * from "./spinner";
export * from "./switch";
export * from "./tabs";
export * from "./text";
export * from "./text-field";
export * from "./toast";
export * from "./toggle";
export * from "./tooltip";
