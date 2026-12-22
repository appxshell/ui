// The theme file format: one `.theme.json` with a `cssVars` section (a valid NSH theme as it stands)
// and a `ui` section for what cssVars cannot hold. The spec is docs/design/tokens-and-themes.md, "Theme
// file"; this file is its code form, and the token lists below are its tables.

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

export type LayerSettings = {
  /** What the layer is drawn with; see MATERIALS. */
  material?: Material;
  /** A CSS box-shadow. Only modal and float take one. */
  shadow?: string;
};

/** A spring: stiffness and damping, as NSH's `spring(stiffness, damping)` takes them. */
export type Spring = [stiffness: number, damping: number];

export type Motion = {
  enter?: string;
  exit?: string;
  standard?: string;
  press?: string;
  smooth?: Spring;
  snappy?: Spring;
  bouncy?: Spring;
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
  style?: string;
  author?: string;
  license?: string;
  homepage?: string;
  modes?: Modes;
  layers?: { [L in Layer]?: LayerSettings };
  motion?: Motion;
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
  { fg: "secondary-foreground", bg: "secondary", min: "body" },
  { fg: "accent-foreground", bg: "accent", min: "body" },
  { fg: "foreground", bg: "muted", min: "body" },
  { fg: "primary-ink", bg: "background", min: "large" },
  { fg: "ring", bg: "background", min: "large" },
  { fg: "destructive", bg: "background", min: "large" },
];

export const CONTRAST_MIN = { body: 4.5, large: 3, "body-high": 7 } as const;
