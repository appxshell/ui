// The theme file format: one `.theme.json` with a `cssVars` section (a valid NSH theme as it stands)
// and a `ui` section for what cssVars cannot hold. The spec is docs/design/tokens-and-themes.md, "Theme
// file"; this file is its code form, and the token lists below are its tables.

/** The five stacking layers, bottom to top. The order is fixed and is not a token. */
export const LAYERS = ["base", "content", "chrome", "modal", "float"] as const;
export type Layer = (typeof LAYERS)[number];

/** A theme's values for one section of cssVars. `syntax` holds the code colors. */
export type CssVarSection = { [token: string]: string | number | SyntaxGroup | undefined; syntax?: SyntaxGroup };

export type SyntaxStyle = { color?: string; font_style?: "italic" | "normal"; font_weight?: number };
export type SyntaxGroup = { [key: string]: SyntaxStyle };

export type CssVars = { theme?: CssVarSection; light?: CssVarSection; dark?: CssVarSection };

/** A value per appearance. */
type ByAppearance<T> = { light?: T; dark?: T };

/** Value shared across appearances or specialized per light/dark appearance. */
export type AppearanceValue<T> = T | ByAppearance<T>;

/** What a layer has besides its color and edge line, the tokens `layer-<layer>-bg` and `layer-<layer>-border`. */
export type LayerSettings = {
  /** On `chrome`: how what lies behind it is blurred, as `blur(26px) saturate(180%)`. */
  filter?: AppearanceValue<string>;
  /** CSS box-shadow, whose `inset` parts are the light on its edge. Every layer but base may carry one. */
  shadow?: AppearanceValue<string>;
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
  /** `spring(stiffness, damping)`, which gives a control a little bounce as it is let go, or a curve. */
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
  /** Where a popup, menu or popover comes from. `y` is for one below its trigger, and turns with the side it is on. */
  popupEnter?: EnterPreset;
  /** Modal dialog entrance animation offset. */
  dialogEnter?: EnterPreset;
};

/**
 * A control face paint recipe. A color is a CSS color, `"token:<name>"`, or a paint of the theme as `var(--<paint>)`,
 * which a shadow can hold too.
 */
export type FaceRecipe = {
  background?: string;
  border?: string;
  borderTop?: string;
  borderBottom?: string;
  borderWidth?: number;
  shadow?: string;
  opacity?: number;
};

export const FACE_STATES = ["rest", "hover", "active", "disabled"] as const;
export type InteractiveFace = { [S in (typeof FACE_STATES)[number]]?: FaceRecipe };

/** The faces that look the same whatever the pointer does. */
export const STILL_FACES = [
  // An entry field, and the trigger of a select or a date field, which stands in the same column.
  "field",
  // A checkbox or radio as a card, and the same while it is chosen.
  "card",
  "cardChosen",
  "segmentedTrack",
  "segmentedPlate",
  // The track of a switch, a slider or a progress bar.
  "groove",
  // The filled part of a slider or a progress bar, over its color.
  "grooveFill",
  // An empty checkbox or radio.
  "empty",
  // A small filled mark: a checked checkbox or radio, or a solid badge.
  "mark",
  // The knob of a switch and of a slider; an outlined switch has a flat one.
  "knob",
] as const;

/** The faces that answer the pointer, with a recipe per state. */
export const INTERACTIVE_FACES = [
  // The main button. A destructive one takes its shadows and opacities, over its own color.
  "primary",
  "secondary",
  // What the pointer does to a trigger, and what it has besides `field`.
  "trigger",
  // Ghost buttons and list rows.
  "ghost",
] as const;

/** The values a choice in `ui.controls` can take, by its path. */
export const CONTROL_OPTIONS = {
  cornerCurve: ["continuous", "circular"],
  fieldEdge: ["box", "bevel-underline"],
  listSelectedMark: ["tint", "bar"],
  spinnerKind: ["ring", "spokes", "arc"],
  progressSweep: ["pingpong", "dual"],
  focusStyle: ["ring", "halo", "double"],
  tooltipSurface: ["popover", "inverse"],
  badgeShape: ["control", "pill"],
  segmentedCapsule: ["never", "touch", "always"],
  segmentedFit: ["inset", "flush"],
  scrollbar: ["system", "thin"],
  menuHighlight: ["accent", "selection", "primary"],
  menuSelectedMark: ["check", "pill"],
  "switch.style": ["default", "outlined", "borderless", "tonal"],
  "slider.style": ["default", "pill", "ringed", "split"],
  "choice.radioDotInteraction": ["none", "settle", "scale"],
} as const;
type Option<K extends keyof typeof CONTROL_OPTIONS> = (typeof CONTROL_OPTIONS)[K][number];

export type SwitchSizeTuple = [trackW: number, trackH: number, thumbW: number, thumbH: number];

export type SwitchControls = {
  /**
   * What the track and thumb look like, and how a pressed thumb moves: `"default"` and `"tonal"` grow it a little,
   * `"outlined"` stretches it inward, `"borderless"` lifts it. `thumbScale` replaces the movement.
   */
  style?: Option<"switch.style">;
  /** Track border width in points when unchecked (`off`) vs checked (`on`). */
  edge?: { off: number; on: number };
  /** Thumb scale factors when unchecked (`off`), checked (`on`), and pressed (`press`). */
  thumbScale?: { off: number; on: number; press?: number };
  /** Exact track/thumb pixel tuples (`[trackW, trackH, thumbW, thumbH]`) per input tier. */
  sizes?: {
    pointer?: SwitchSizeTuple;
    touch?: SwitchSizeTuple;
  };
};

export type SliderControls = {
  /**
   * What the track and thumb look like, and how a dragged thumb moves: `"default"` scales it, `"pill"` lifts it,
   * `"ringed"` changes the width of its ring. `"split"` is a bar that gets thinner, in a gap between the two parts of
   * the track.
   */
  style?: Option<"slider.style">;
  /** Track thickness and thumb dimensions per input tier. */
  sizes?: {
    pointer?: { track?: number; thumbW?: number; thumbH?: number };
    touch?: { track?: number; thumbW?: number; thumbH?: number };
  };
};

export type ChoiceControls = {
  /** Unchecked checkbox/radio omits resting border stroke. */
  borderlessUnchecked?: boolean;
  /** Checked radio fills the outer circle with `primary` and paints an inverse inner dot. */
  radioFilledChecked?: boolean;
  /** Radio inner dot press/hover animation: `"none"`, `"settle"`, or `"scale"`. */
  radioDotInteraction?: Option<"choice.radioDotInteraction">;
  checkboxBox?: { pointer?: number; touch?: number; radiusPointer?: number; radiusTouch?: number };
  radioOuter?: { pointer?: number; touch?: number; dotPointer?: number; dotTouch?: number };
};

/** The faces with a recipe for each appearance, as resolution and the components read them. */
export type FacesByAppearance = {
  [F in (typeof STILL_FACES)[number]]?: ByAppearance<FaceRecipe>;
} & {
  [F in (typeof INTERACTIVE_FACES)[number]]?: ByAppearance<InteractiveFace>;
} & {
  /** `from`: starts as that face, so that the theme writes only what differs. */
  trigger?: { from?: "secondary" };
};

/** The faces as a theme writes them: a recipe that light and dark share is written once, without the two keys. */
export type ControlFaces = {
  [F in (typeof STILL_FACES)[number]]?: AppearanceValue<FaceRecipe>;
} & {
  [F in (typeof INTERACTIVE_FACES)[number]]?: AppearanceValue<InteractiveFace>;
} & {
  trigger?: { from?: "secondary" };
};

/** `faces` with every recipe that light and dark share given to both. */
export function facesByAppearance(faces: ControlFaces): FacesByAppearance {
  return Object.fromEntries<unknown>(
    Object.entries(faces).map(([name, face]) => {
      if ("light" in face || "dark" in face) return [name, face];
      const { from, ...shared } = face as { from?: string };
      return [name, { ...(from ? { from } : {}), light: shared, dark: shared }];
    }),
  );
}

export type ControlsSettings = {
  /** Corner curve family: `"continuous"` (squircle) or `"circular"` (standard arc). */
  cornerCurve?: Option<"cornerCurve">;
  /**
   * Entry field border geometry: `"box"` (all four sides) or `"bevel-underline"` (card + bottom accent). A field
   * without a line is a box whose `faces.field` has a transparent `border`.
   */
  fieldEdge?: Option<"fieldEdge">;
  /** ListRow selection marker: `"tint"` (soft selection wash) or `"bar"` (leading accent indicator). */
  listSelectedMark?: Option<"listSelectedMark">;
  /** Activity indicator visual form: `"ring"`, `"spokes"` (12-spoke daisy), or `"arc"` (open arc). */
  spinnerKind?: Option<"spinnerKind">;
  /** Indeterminate progress sweep pattern: `"pingpong"` or `"dual"`. */
  progressSweep?: Option<"progressSweep">;
  /** How focus is drawn. `"double"` is a `foreground` frame with a line of `background` inside it. */
  focusStyle?: Option<"focusStyle">;
  /** Tooltip bubble surface: `"popover"` (standard card) or `"inverse"` (high-contrast inverse). */
  tooltipSurface?: Option<"tooltipSurface">;
  /** Tooltip bubble shadow per appearance. */
  tooltipShadow?: ByAppearance<string>;
  /** Badge corner shape: `"control"` or `"pill"`. */
  badgeShape?: Option<"badgeShape">;
  /** Dim button label ink while pressed (`TextFillColorSecondary`). */
  dimLabelOnPress?: boolean;
  /** Where SegmentedControl and ToggleGroup are capsules: `"never"`, `"touch"`, or `"always"`. */
  segmentedCapsule?: Option<"segmentedCapsule">;
  /** Whether the plate stands off its track, or fills it to the edge. */
  segmentedFit?: Option<"segmentedFit">;
  /**
   * The bars of scroll views on Windows, Linux and the Web: `"system"` or `"thin"`, a pill that widens under the
   * pointer and hides at rest. macOS, phones and high contrast keep the system's.
   */
  scrollbar?: Option<"scrollbar">;
  /** Progress bar track thickness in points across pointer & touch. */
  progressHeight?: { pointer?: number; touch?: number };
  /** Desktop single-line list row min height in points. */
  listRowHeight?: number;
  /**
   * Highlight fill for active/hovered menu and select rows: `"accent"` (neutral wash), `"selection"` (tonal container),
   * or `"primary"` (solid accent + inverse ink).
   */
  menuHighlight?: Option<"menuHighlight">;
  /** Selected row indicator in menu and select popups: `"check"` (trailing check) or `"pill"` (leading accent bar). */
  menuSelectedMark?: Option<"menuSelectedMark">;
  /** Popup option row height in points for Select and Menu across pointer and touch. */
  menuRowHeight?: { pointer?: number; touch?: number };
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

type ThemeKind = "platform" | "builtin" | "user";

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
  /** When true, neutral surfaces, tonal containers, dividers and inks derive their OKLCH hue from `primary`. */
  dynamicSurface?: boolean;
  /**
   * Colors this theme uses more than once in its faces and shadows, by a name of its own, which they hold as
   * `var(--<paint>)`. They are not tokens: no other theme and no component knows them.
   */
  paints?: ByAppearance<Record<string, string>>;
  layers?: { [L in Layer]?: LayerSettings };
  motion?: Motion;
  controls?: ControlsSettings;
};

export type ThemeFile = { ui: UiSection; cssVars: CssVars };

/** A `var(--name)` with no fallback, inside any text. */
export const VAR_NAME = /var\(--([a-z0-9-]+)\)/g;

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
