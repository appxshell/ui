// The theme file format: one `.theme.json` with a `cssVars` section (a valid NSH theme as it stands)
// and a `ui` section for what cssVars cannot hold. The spec is docs/design/tokens-and-themes.md, "Theme
// file"; this file is its code form, and the token lists below are its tables.

import { type Layer, LAYERS, type Material, type MaterialPreset, MATERIALS, type MaterialSpec } from "./material";

export { MATERIALS, LAYERS, type Layer, type Material, type MaterialPreset, type MaterialSpec };

/** A theme's values for one section of cssVars. `syntax` holds the code colors. */
export type CssVarSection = { [token: string]: string | number | SyntaxGroup | undefined; syntax?: SyntaxGroup };

export type SyntaxStyle = { color?: string; font_style?: "italic" | "normal"; font_weight?: number };
export type SyntaxGroup = { [key: string]: SyntaxStyle };

export type CssVars = { theme?: CssVarSection; light?: CssVarSection; dark?: CssVarSection };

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
  /** What the layer is drawn with; see MATERIALS. One for both appearances, or one for each. */
  material?: AppearanceValue<Material>;
  /**
   * On `float`: the material of Menu, Select, Popover and the calendar, where it differs from that of Tooltip and Toast
   * (default: `material`).
   */
  popupMaterial?: AppearanceValue<Material>;
  /** On `chrome`: the material of a panel docked to the left or right edge, a sidebar (default: `material`). */
  sideMaterial?: AppearanceValue<Material>;
  /** CSS box-shadow (string or light/dark map). Every layer but base may carry one; that of chrome is a sheen. */
  shadow?: AppearanceValue<string>;
  /** Optional translucent border stroke per appearance (e.g. flyout stroke or transparent). */
  border?: AppearanceValue<string>;
};

/** A spring: stiffness and damping, as NSH's `spring(stiffness, damping)` takes them. */
export type Spring = [stiffness: number, damping: number];

export type EnterPreset = {
  scale?: number;
  y?: number;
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
  /** Fill of the unfilled part of the track per appearance; left out, the theme's groove. */
  trackFill?: { light?: string; dark?: string };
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
  /** The trigger of a select. */
  trigger?: { light?: InteractiveFace; dark?: InteractiveFace };
  ghost?: { light?: InteractiveFace; dark?: InteractiveFace };
  listRow?: { light?: InteractiveFace; dark?: InteractiveFace };
  card?: { light?: FaceRecipe; dark?: FaceRecipe };
  segmentedTrack?: { light?: FaceRecipe; dark?: FaceRecipe };
  segmentedPlate?: { light?: FaceRecipe; dark?: FaceRecipe };
  textField?: { light?: FaceRecipe; dark?: FaceRecipe };
};

/** A finish over the color a component brings: its bevel, and how strong that color lies over glass. */
export type ColorFinish = {
  /** Bevel and drop shadow of the control. */
  shadow?: string;
  /** Opacity of the color at the very edge of real glass, in (0, 1]. Only `filled` thins there. */
  glass?: number;
};

/** A finish with a color of its own. */
export type PartFinish = {
  /** Color of a large part: the track or the plate of a segmented control. */
  background?: string;
  /** Color of a small part, which needs more contrast: the track or the knob of a switch or a slider. */
  small?: string;
  border?: string;
  shadow?: string;
};

/**
 * The three finishes that controls share. A component picks one by its role and holds no values of its own; a finish
 * that a theme leaves out keeps the plain tokens.
 */
export type ControlFinishes = {
  /** The color of an action or of a choice made: main and destructive buttons, solid badges, checked marks. */
  filled?: { light?: ColorFinish; dark?: ColorFinish };

  /** What a selection or a knob moves in. */
  track?: { light?: PartFinish; dark?: PartFinish };
  /** What moves in a track: the selected plate, the knob of a switch or a slider. */
  knob?: { light?: PartFinish; dark?: PartFinish };
};

/** What fills real glass under a control without a role color, translucent so that the page still shows. */
export type GlassFills = {
  /** Buttons, toggles and neutral badges. */
  neutral?: string;
  /** Entry fields and select triggers. */
  field?: string;
  /** The line around them. Without one the bright edge of the glass is the only edge. */
  fieldLine?: string;
  /** The groove that segments, pill tabs and toggle groups sit in. */
  track?: string;
  /** Opacity of a badge's status color, in (0, 1]. */
  status?: number;
};

export type ControlsSettings = {
  /** What controls are drawn as: `"glass"`, or `"none"` for the theme's own fills. */
  material?: "glass" | "none";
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
  /** Tabs indicator archetype: `"line"`, `"pill"`, or `"fill"`. */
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
  /** Modal scrim backdrop color. */
  scrimColor?: string;
  /** Dim button label ink while pressed (`TextFillColorSecondary`). */
  dimLabelOnPress?: boolean;
  /** Where SegmentedControl and pill Tabs are capsules: `"never"`, `"touch"`, or `"always"`. */
  segmentedCapsule?: "never" | "touch" | "always";
  /** Progress bar track thickness in points across pointer & touch. */
  progressHeight?: { pointer: number; touch: number };
  /** Desktop single-line list row min height in points. */
  listRowHeight?: number;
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
  /** Optional per-theme overrides for the named material registry (`MATERIAL_REGISTRY`). */
  materials?: Partial<Record<MaterialPreset, Partial<MaterialSpec>>>;
  switch?: SwitchControls;
  slider?: SliderControls;
  choice?: ChoiceControls;
  faces?: ControlFaces;
  /** The finishes that controls share; `switch`, `slider` and `faces` refine single parts for a platform's look. */
  finishes?: ControlFinishes;
  /** Fills of controls drawn as glass (`material: "glass"`). */
  glassFills?: { light?: GlassFills; dark?: GlassFills };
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
  "textarea-radius",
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
  { fg: "destructive-ink", bg: "background", min: "large" },
  { fg: "destructive-ink", bg: "popover", min: "large" },
];

export const CONTRAST_MIN = { body: 4.5, large: 3, "body-high": 7 } as const;
