// ui's base theme: every default expression from the token tables of docs/design/tokens-and-themes.md,
// and the values every theme shares (type scale, sizes, durations). Resolution starts here, so a theme's
// own value wins when written and the derived value follows when not.

import type { CssVars, Modes, Motion, UiSection } from "./format";

const derivedColors = (subtle: string, glass: string) => ({
  chrome: "var(--card)",
  "card-foreground": "var(--foreground)",
  "popover-foreground": "var(--foreground)",
  "primary-ink": "var(--primary)",
  "secondary-foreground": "var(--foreground)",
  "accent-foreground": "var(--foreground)",
  selection: "color-mix(in oklch, var(--primary) 12%, transparent)",
  line: "var(--border)",
  ring: "var(--primary-ink)",
  "info-subtle": `color-mix(in oklch, var(--info) ${subtle}, transparent)`,
  "success-subtle": `color-mix(in oklch, var(--success) ${subtle}, transparent)`,
  "warning-subtle": `color-mix(in oklch, var(--warning) ${subtle}, transparent)`,
  "destructive-subtle": `color-mix(in oklch, var(--destructive) ${subtle}, transparent)`,
  "chart-1": "var(--primary)",
  "chart-2": "var(--info)",
  "chart-3": "var(--success)",
  "chart-4": "var(--warning)",
  "chart-5": "var(--destructive)",
  "layer-base-bg": "var(--background)",
  "layer-content-bg": "var(--card)",
  "layer-chrome-bg": "var(--chrome)",
  "layer-modal-bg": "var(--popover)",
  "layer-float-bg": "var(--popover)",
  "layer-content-border": "var(--border)",
  "layer-chrome-border": "var(--line)",
  "layer-modal-border": "var(--border)",
  "layer-float-border": "var(--border)",
  // What glass lays over the blurred backdrop; step 5 thickens it until text reads (decision 0008).
  "glass-tint": `color-mix(in oklch, var(--background) ${glass}, transparent)`,
  "terminal-bg": "var(--background)",
  "terminal-fg": "var(--foreground)",
  "terminal-cursor": "var(--primary-ink)",
  "terminal-cursor-text": "var(--terminal-bg)",
  "terminal-selection": "var(--selection)",
});

/** Values every theme shares, and the default expressions, in cssVars. */
export const BASE_CSS_VARS: CssVars = {
  theme: {
    scrim: "oklch(0 0 0 / 40%)",
    radius: "8px",
    "radius-control": "var(--radius)",
    "radius-container": "calc(var(--radius) + 4px)",
    "radius-modal": "calc(var(--radius) + 6px)",
    "stroke-hairline": "1px",
    "stroke-control": "1px",
    "button-radius": "var(--radius-control)",
    "input-radius": "var(--radius-control)",
    "card-radius": "var(--radius-container)",
    "popover-radius": "var(--radius-container)",
    "dialog-radius": "var(--radius-modal)",
    "focus-ring-width": 2,
    "press-scale": 0.97,
    "control-sm": "24px",
    "control-md": "28px",
    "control-lg": "32px",
    "icon-sm": "12px",
    "icon-md": "16px",
    "icon-lg": "20px",
    "hit-min": "0px",
    "space-control-x": "8px",
    "space-control-gap": "8px",
    "space-item-inset": "4px",
    "space-item-x": "8px",
    "space-container": "12px",
    "space-container-gap": "12px",
    "text-caption": "11px",
    "text-caption--line-height": "16px",
    "text-detail": "12px",
    "text-detail--line-height": "16px",
    "text-body": "13px",
    "text-body--line-height": "20px",
    "text-label": "14px",
    "text-label--line-height": "20px",
    "text-title": "16px",
    "text-title--line-height": "24px",
    "text-headline": "20px",
    "text-headline--line-height": "28px",
    "text-display": "26px",
    "text-display--line-height": "32px",
    "font-weight-label": 500,
    "font-weight-title": 600,
    "tracking-title": "0px",
    "duration-instant": 120,
    "duration-fast": 180,
    "duration-base": 240,
    "duration-slow": 360,
    "duration-slower": 500,
  },
  light: derivedColors("12%", "72%"),
  dark: derivedColors("20%", "84%"),
};

/** Touch sizing and compact density, shared by every theme. */
export const BASE_MODES: Modes = {
  "input-touch": {
    theme: {
      "control-sm": "36px",
      "control-md": "44px",
      "control-lg": "48px",
      "icon-sm": "16px",
      "icon-md": "20px",
      "icon-lg": "24px",
      "hit-min": "44px",
      "space-item-inset": "8px",
      "text-caption": "12px",
      "text-detail": "13px",
      "text-detail--line-height": "20px",
      "text-body": "15px",
      "text-label": "15px",
      "text-headline": "22px",
      "text-display": "28px",
      "text-display--line-height": "36px",
    },
  },
  "density-compact": {
    theme: {
      "control-sm": "20px",
      "control-md": "24px",
      "control-lg": "28px",
      "space-control-x": "4px",
    },
  },
};

export const BASE_MOTION: Required<Motion> = {
  enter: "cubic-bezier(0, 0, 0.2, 1)",
  exit: "cubic-bezier(0.4, 0, 1, 1)",
  standard: "cubic-bezier(0.4, 0, 0.2, 1)",
  press: "cubic-bezier(0.22, 1, 0.36, 1)",
  smooth: [300, 30],
  snappy: [500, 30],
  bouncy: [400, 18],
};

export const BASE_LAYERS: NonNullable<UiSection["layers"]> = {
  base: { material: "none" },
  content: { material: "none" },
  chrome: { material: "none" },
  modal: { material: "none", shadow: "0 8px 32px oklch(0 0 0 / 0.16)" },
  float: { material: "none", shadow: "0 4px 16px oklch(0 0 0 / 0.12)" },
};

/** Tokens whose values touch sizing or compact density may change, and whose floors the import checks hold. */
export const SIZE_FLOORS = { pointer: 20, touch: 32, hit: 44 } as const;
