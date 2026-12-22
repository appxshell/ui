// The theme file format: one `.theme.json` with a `cssVars` section (a valid NSH theme as it stands)
// and a `ui` section for what cssVars cannot hold. The spec is docs/design/tokens-and-themes.md, "Theme
// file"; this file is its code form, and the token lists below are its tables.

import type { GlassClarity, GlassClaritySpec } from "./material";

/** A theme's values for one section of cssVars. `syntax` holds the code colors. */
export type CssVarSection = { [token: string]: string | number | SyntaxGroup | undefined; syntax?: SyntaxGroup };

export type SyntaxStyle = { color?: string; font_style?: "italic" | "normal"; font_weight?: number };
export type SyntaxGroup = { [key: string]: SyntaxStyle };

export type CssVars = { theme?: CssVarSection; light?: CssVarSection; dark?: CssVarSection };

/** The five layers, bottom to top. The order is fixed and is not a token. */
export const LAYERS = ["base", "content", "chrome", "modal", "float"] as const;
export type Layer = (typeof LAYERS)[number];

/**
 * What a layer is drawn with: `none` is solid, `system` the platform's own material, `glass` ui's one glass on every
 * platform (decision 0008). Which material, and how glass is drawn on a device, is ui's.
 */
export const MATERIALS = ["none", "system", "glass"] as const;
export type Material = (typeof MATERIALS)[number];

/** System window backdrop material (Windows 11 Mica / Mica Alt / Acrylic, macOS NSVisualEffectMaterial). */
export const WINDOW_BACKDROPS = ["none", "window", "sidebar", "popover", "hud"] as const;
export type WindowBackdrop = (typeof WINDOW_BACKDROPS)[number];

export type WindowSettings = {
  /** Window-level system backdrop behind the app's content. */
  backdrop?: WindowBackdrop;
};

/** Value shared across appearances or specialized per light/dark appearance. */
export type AppearanceValue<T> = T | { light?: T; dark?: T };

export type LayerSettings = {
  /** What the layer is drawn with; see MATERIALS. */
  material?: Material;
  /** CSS box-shadow (string or light/dark map). Modal, float, and chrome sheen may carry one. */
  shadow?: AppearanceValue<string>;
  /** Optional translucent border stroke per appearance (e.g. flyout stroke or transparent). */
  border?: AppearanceValue<string>;
};

/** A spring: stiffness and damping, as NSH's `spring(stiffness, damping)` takes them. */
export type Spring = [stiffness: number, damping: number];

export type EnterPreset = {
  scale?: number;
  y?: number;
  spring?: "smooth" | "snappy" | "bouncy";
};

export type Motion = {
  enter?: string;
  exit?: string;
  standard?: string;
  press?: string;
  smooth?: Spring;
  snappy?: Spring;
  bouncy?: Spring;
  /** Activity spinner full rotation cycle in ms. */
  spinDuration?: number;
  /** Indeterminate progress sweep cycle in ms. */
  sweepDuration?: number;
  /** Tooltip entrance/exit transition duration in ms. */
  tooltipDuration?: number;
  /** Elastic horizontal stretch peak on SegmentedControl plate change (1 = none). */
  segmentStretch?: number;
  /** Popup / menu / popover entrance animation offset. */
  popupEnter?: EnterPreset;
  /** Modal dialog entrance animation offset. */
  dialogEnter?: EnterPreset;
};

/** A control face paint recipe; color fields accept CSS colors or `"token:<name>"` references. */
export type FaceRecipe = {
  background?: string;
  border?: string;
  borderTop?: string;
  borderBottom?: string;
  borderWidth?: number;
  shadow?: string;
  opacity?: number;
};

export type InteractiveFace = {
  rest?: FaceRecipe;
  hover?: FaceRecipe;
  active?: FaceRecipe;
  disabled?: FaceRecipe;
};

export type SwitchSizeTuple = [trackW: number, trackH: number, thumbW: number, thumbH: number];

export type SwitchControls = {
  /** Track/thumb visual archetype: `"default"`, `"outlined"`, `"borderless"`, or `"tonal"`. */
  style?: "default" | "outlined" | "borderless" | "tonal";
  /** Thumb micro-interaction: `"subtle"`, `"lift"` (glass press lift), or `"stretch"` (inward pill stretch). */
  thumbInteraction?: "subtle" | "lift" | "stretch";
  /** Track border width in points when unchecked (`off`) vs checked (`on`). */
  edge?: { off: number; on: number };
  /** Thumb scale factors when unchecked (`off`), checked (`on`), and pressed (`press`). */
  thumbScale?: { off: number; on: number; press?: number };
  /** Unchecked track fill override per appearance. */
  trackOff?: { light?: string; dark?: string };
  /** Unchecked thumb fill override per appearance (used by `style: "default"` so knobs stay raised over dark tracks). */
  thumbOff?: { light?: string; dark?: string };
  /** Thumb shadow override per appearance. */
  thumbShadow?: { light?: string; dark?: string };
  /** Exact track/thumb pixel tuples (`[trackW, trackH, thumbW, thumbH]`) per input tier. */
  sizes?: {
    pointer?: SwitchSizeTuple;
    touch?: SwitchSizeTuple;
  };
};

export type SliderControls = {
  /** Track/thumb visual archetype: `"default"`, `"pill"`, `"ringed"`, or `"tonal"`. */
  style?: "default" | "pill" | "ringed" | "tonal";
  /** Drag micro-interaction: `"scale"`, `"lift"`, or `"ring"`. */
  thumbInteraction?: "scale" | "lift" | "ring";
  /** Thumb fill override per appearance (used by `style: "default"` so knobs stay solid and legible in dark mode). */
  thumbFill?: { light?: string; dark?: string };
  /** Thumb border override per appearance (used by `style: "default"`). */
  thumbBorder?: { light?: string; dark?: string };
  /** Thumb shadow override per appearance. */
  thumbShadow?: { light?: string; dark?: string };
  /** Track thickness and thumb dimensions per input tier. */
  sizes?: {
    pointer?: { track: number; thumbW: number; thumbH: number };
    touch?: { track: number; thumbW: number; thumbH: number };
  };
};

export type ChoiceControls = {
  /** Unchecked checkbox/radio omits resting border stroke. */
  borderlessUnchecked?: boolean;
  /** Checked radio fills the outer circle with `primary` and paints an inverse inner dot. */
  radioFilledChecked?: boolean;
  /** Radio inner dot press/hover animation: `"none"`, `"settle"`, or `"scale"`. */
  radioDotInteraction?: "none" | "settle" | "scale";
  checkboxBox?: { pointer: number; touch: number; radiusPointer: number; radiusTouch: number };
  radioOuter?: { pointer: number; touch: number; dotPointer: number; dotTouch: number };
};

export type ControlFaces = {
  well?: { light?: FaceRecipe; dark?: FaceRecipe };
  primary?: { light?: InteractiveFace; dark?: InteractiveFace };
  destructive?: { light?: InteractiveFace; dark?: InteractiveFace };
  secondary?: { light?: InteractiveFace; dark?: InteractiveFace };
  outline?: { light?: InteractiveFace; dark?: InteractiveFace };
  ghost?: { light?: InteractiveFace; dark?: InteractiveFace };
  listRow?: { light?: InteractiveFace; dark?: InteractiveFace };
  card?: { light?: FaceRecipe; dark?: FaceRecipe };
  segmentedTrack?: { light?: FaceRecipe; dark?: FaceRecipe };
  segmentedPlate?: { light?: FaceRecipe; dark?: FaceRecipe };
  textField?: { light?: FaceRecipe; dark?: FaceRecipe };
  textFieldSoft?: { light?: FaceRecipe; dark?: FaceRecipe };
};

export type ControlsSettings = {
  /** Corner curve family: `"continuous"` (squircle) or `"circular"` (standard arc). */
  cornerCurve?: "continuous" | "circular";
  /**
   * Entry field border geometry: `"box"` (all four sides), `"bevel-underline"` (card + bottom accent), or
   * `"filled-underline"` (muted fill + bottom line).
   */
  fieldEdge?: "box" | "bevel-underline" | "filled-underline";
  /**
   * ListRow selection marker: `"tint"` (soft selection wash), `"bar"` (leading accent indicator), or `"capsule"`
   * (pill-shaped row).
   */
  listSelectedMark?: "tint" | "bar" | "capsule";
  /** Default Tabs indicator archetype: `"line"`, `"pill"`, or `"fill"`. */
  tabIndicator?: "line" | "pill" | "fill";
  /** Activity indicator visual form: `"ring"`, `"spokes"` (12-spoke daisy), or `"arc"` (open arc). */
  spinnerKind?: "ring" | "spokes" | "arc";
  /** Indeterminate progress sweep pattern: `"pingpong"` or `"dual"`. */
  progressSweep?: "pingpong" | "dual";
  /** Focus indicator archetype: `"ring"`, `"halo"`, `"double"`, or `"underline"`. */
  focusStyle?: "ring" | "halo" | "double" | "underline";
  /** Inner separator & outer stroke colors for `"double"` focus frames. */
  focusDouble?: { light?: { inner: string; outer: string }; dark?: { inner: string; outer: string } };
  /** Tooltip bubble surface: `"popover"` (standard card) or `"inverse"` (high-contrast inverse). */
  tooltipSurface?: "popover" | "inverse";
  /** Tooltip bubble shadow per appearance. */
  tooltipShadow?: { light?: string; dark?: string };
  /** Badge corner shape: `"control"` or `"pill"`. */
  badgeShape?: "control" | "pill";
  /** Sheet inward corner radius in points. */
  sheetRadius?: number;
  /** Modal scrim backdrop color. */
  scrimColor?: string;
  /** Dim button label ink while pressed (`TextFillColorSecondary`). */
  dimLabelOnPress?: boolean;
  /** SegmentedControl default capsule rule: `"never"`, `"touch"`, or `"always"`. */
  segmentedCapsule?: "never" | "touch" | "always";
  /** Optional button corner radius override per input tier. */
  buttonCorners?: {
    pointer?: number;
    touch?: number;
  };
  /** Progress bar track thickness in points across pointer & touch. */
  progressHeight?: { pointer: number; touch: number };
  /** Desktop single-line list row min height in points. */
  listRowHeight?: number;
  /** Whether outline buttons use raised card face instead of transparent. */
  outlineRaised?: boolean;
  /**
   * Highlight fill for active/hovered menu and select rows: `"accent"` (neutral wash), `"selection"` (tonal container),
   * or `"primary"` (solid accent + inverse ink).
   */
  menuHighlight?: "accent" | "selection" | "primary";
  /** Selected row indicator in menu and select popups: `"check"` (trailing check) or `"pill"` (leading accent bar). */
  menuSelectedMark?: "check" | "pill";
  /** Popup option row height in points for Select and Menu across pointer and touch. */
  menuRowHeight?: { pointer: number; touch: number };
  /** Multi-layer optical glass edge sheen shadows per clarity tier and appearance. */
  glassSheen?: {
    clear?: { light?: string; dark?: string };
    regular?: { light?: string; dark?: string };
  };
  /** Optional per-theme overrides for the optical glass clarity parameter table (`GLASS_CLARITIES`). */
  glassClarities?: Partial<Record<GlassClarity, Partial<GlassClaritySpec>>>;
  switch?: SwitchControls;
  slider?: SliderControls;
  choice?: ChoiceControls;
  faces?: ControlFaces;
};

export type Modes = {
  "contrast-high"?: { light?: CssVarSection; dark?: CssVarSection };
  "input-touch"?: CssVars;
  "density-compact"?: CssVars;
};

export type ThemeKind = "platform" | "builtin" | "user";

export type UiSection = {
  id: string;
  name: string | { [locale: string]: string };
  version: string;
  spec: number;
  kind: ThemeKind;
  extends?: string;
  platform?: "apple" | "windows" | "android";
  author?: string;
  license?: string;
  homepage?: string;
  modes?: Modes;
  window?: WindowSettings;
  /** When true, neutral surfaces, tonal containers, dividers and inks derive their OKLCH hue from `primary`. */
  dynamicSurface?: boolean;
  layers?: { [L in Layer]?: LayerSettings };
  motion?: Motion;
  controls?: ControlsSettings;
};

export type ThemeFile = { ui: UiSection; cssVars: CssVars };

/** The token spec version this code reads. */
export const SPEC_VERSION = 1;

/** The 13 colors a theme with no `extends` must give, in light and dark. */
export const REQUIRED_COLORS = [
  "background",
  "card",
  "popover",
  "muted",
  "foreground",
  "muted-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "accent",
  "border",
  "input",
  "destructive",
] as const;

/** The component overrides: the one fixed list of component-level tokens. */
export const COMPONENT_OVERRIDES = [
  "button-radius",
  "input-radius",
  "card-radius",
  "popover-radius",
  "dialog-radius",
  "focus-ring-width",
  "press-scale",
] as const;

export const TERMINAL_COLORS = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"] as const;

export const SYNTAX_KEYS = [
  "comment",
  "keyword",
  "string",
  "number",
  "title",
  "attribute",
  "type",
  "operator",
] as const;

/** NSH's own default theme tokens ui keeps for places that use NSH components directly. */
export const NSH_KEPT = [
  "sidebar",
  "sidebar-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
  "font-sans",
  "font-mono",
] as const;

/** The pairs import checks for contrast: text, its background, and the least ratio. */
export const CONTRAST_PAIRS: readonly { fg: string; bg: string; min: "body" | "large" }[] = [
  { fg: "foreground", bg: "background", min: "body" },
  { fg: "card-foreground", bg: "card", min: "body" },
  { fg: "popover-foreground", bg: "popover", min: "body" },
  { fg: "muted-foreground", bg: "background", min: "body" },
  { fg: "muted-foreground", bg: "card", min: "body" },
  // The label of a filled control: 3:1, as large text (decision 0007).
  { fg: "primary-foreground", bg: "primary", min: "large" },
  { fg: "destructive-foreground", bg: "destructive", min: "large" },
  { fg: "info-foreground", bg: "info", min: "large" },
  { fg: "success-foreground", bg: "success", min: "large" },
  { fg: "warning-foreground", bg: "warning", min: "large" },
  { fg: "secondary-foreground", bg: "secondary", min: "body" },
  { fg: "accent-foreground", bg: "accent", min: "body" },
  { fg: "foreground", bg: "muted", min: "body" },
  { fg: "primary-ink", bg: "background", min: "large" },
  { fg: "ring", bg: "background", min: "large" },
  { fg: "destructive", bg: "background", min: "large" },
];

export const CONTRAST_MIN = { body: 4.5, large: 3, "body-high": 7 } as const;
