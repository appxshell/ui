// The style switches: the few structural choices a style makes. Only the design spec
// (docs/design/tokens-and-themes.md, "Style switches") adds one; the caps check holds this list to it.

/** Each switch and the values it may take. */
export const SWITCHES = {
  "field-trigger": ["field", "button"],
  "field-edge": ["box", "underline"],
  focus: ["ring", "underline"],
  "control-inset": ["none", "inset"],
  "thumb-stroke": ["none", "stroke"],
  "selected-mark": ["check", "pill"],
  "tab-indicator": ["line", "pill", "fill"],
} as const;

export type SwitchName = keyof typeof SWITCHES;

/** One value for every switch: what a style is. */
export type Switches = { readonly [K in SwitchName]: (typeof SWITCHES)[K][number] };
