// ui's base theme: every default expression from the token tables of docs/design/tokens-and-themes.md,
// and the values every theme shares (type scale, sizes, durations). Resolution starts here, so a theme's
// own value wins when written and the derived value follows when not.

import type { ControlsSettings, CssVars, Modes, Motion, UiSection } from "./format";

const derivedColors = (subtle: string, glass: string, rim: string, selection: string) => ({
  chrome: "var(--card)",
  "card-foreground": "var(--foreground)",
  "popover-foreground": "var(--foreground)",
  "primary-ink": "var(--primary)",
  "destructive-ink": "var(--destructive)",
  "destructive-foreground": "oklch(1 0 0)",
  "info-foreground": "oklch(1 0 0)",
  "success-foreground": "oklch(1 0 0)",
  "warning-foreground": "oklch(1 0 0)",
  "secondary-foreground": "var(--foreground)",
  "accent-foreground": "var(--foreground)",
  "accent-active": "color-mix(in oklch, var(--accent) 94%, var(--foreground))",
  selection: `color-mix(in oklch, var(--primary) ${selection}, transparent)`,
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
  "glass-rim": rim,
  "terminal-bg": "var(--background)",
  "terminal-fg": "var(--foreground)",
  "terminal-cursor": "var(--primary-ink)",
  "terminal-cursor-text": "var(--terminal-bg)",
  "terminal-selection": "var(--selection)",
});

/** Values every theme shares, and the default expressions, in cssVars. */
export const BASE_CSS_VARS: CssVars = {
  theme: {
    "font-sans":
      '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Noto Sans CJK SC", sans-serif',
    "font-mono": 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "PingFang SC", monospace',
    scrim: "oklch(0 0 0 / 40%)",
    radius: "8px",
    "radius-container": "calc(var(--radius) + var(--space-popup))",
    "radius-modal": "var(--radius-container)",
    "stroke-hairline": "1px",
    "stroke-control": "1px",
    "button-radius": "var(--radius)",
    "input-radius": "var(--radius)",
    "textarea-radius": "var(--input-radius)",
    "focus-ring-width": 2,
    "press-scale": 0.97,
    "control-sm": "24px",
    "control-md": "28px",
    "control-lg": "32px",
    "icon-sm": "12px",
    "icon-md": "16px",
    "icon-lg": "20px",
    "hit-min": "0px",
    "space-control-x": "10px",
    "space-field-x": "var(--space-control-x)",
    "space-button-x": "12px",
    "space-button-icon-x": "10px",
    "space-row-gap": "2px",
    "space-part-gap": "4px",
    "space-control-gap": "8px",
    "space-item-inset": "4px",
    "space-item-x": "8px",
    "space-popup": "4px",
    "space-menu-x": "calc(var(--space-field-x) - var(--space-popup))",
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
  light: derivedColors("12%", "56%", "oklch(1 0 0 / 0.88)", "12%"),
  dark: derivedColors("20%", "64%", "oklch(1 0 0 / 0.24)", "20%"),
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
      "space-control-x": "12px",
      "space-button-x": "18px",
      "space-button-icon-x": "14px",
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
      "space-control-x": "8px",
      "space-button-x": "10px",
      "space-button-icon-x": "8px",
      "space-container": "12px",
      "space-container-gap": "8px",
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
  spinDuration: 750,
  sweepDuration: 1350,
  tooltipDuration: 120,
  segmentStretch: 1,
  popupEnter: { scale: 0.96, y: -4 },
  dialogEnter: { scale: 0.96, y: 6 },
};

export const BASE_LAYERS: NonNullable<UiSection["layers"]> = {
  base: { material: "none" },
  content: { material: "none" },
  chrome: { material: { light: "mist", dark: "pearl" } },
  modal: {
    material: { light: "pearl", dark: "linen" },
    shadow: {
      light: "0 16px 48px oklch(0 0 0 / 0.16), 0 0 0 1px oklch(0 0 0 / 0.06)",
      dark: "0 16px 48px oklch(0 0 0 / 0.45), 0 0 0 1px oklch(1 0 0 / 0.08)",
    },
  },
  float: {
    material: { light: "pearl", dark: "linen" },
    shadow: {
      light: "0 8px 28px oklch(0 0 0 / 0.12), 0 1px 3px oklch(0 0 0 / 0.06)",
      dark: "0 8px 28px oklch(0 0 0 / 0.42), 0 0 0 1px oklch(1 0 0 / 0.08)",
    },
  },
};

export type ResolvedControls = Required<
  Pick<
    ControlsSettings,
    | "material"
    | "cornerCurve"
    | "fieldEdge"
    | "listSelectedMark"
    | "tabIndicator"
    | "spinnerKind"
    | "progressSweep"
    | "focusStyle"
    | "tooltipSurface"
    | "badgeShape"
    | "scrimColor"
    | "dimLabelOnPress"
    | "segmentedCapsule"
    | "progressHeight"
    | "listRowHeight"
    | "menuHighlight"
    | "menuSelectedMark"
    | "menuRowHeight"
  >
> &
  ControlsSettings;

export const BASE_CONTROLS: ResolvedControls = {
  material: "none",
  cornerCurve: "continuous",
  fieldEdge: "box",
  listSelectedMark: "tint",
  tabIndicator: "line",
  spinnerKind: "ring",
  progressSweep: "pingpong",
  focusStyle: "ring",
  tooltipSurface: "popover",
  tooltipShadow: {
    light: "0 4px 14px oklch(0 0 0 / 0.12)",
    dark: "0 4px 16px oklch(0 0 0 / 0.38)",
  },
  badgeShape: "control",
  scrimColor: "oklch(0 0 0 / 0.42)",
  dimLabelOnPress: false,
  segmentedCapsule: "never",
  progressHeight: { pointer: 4, touch: 6 },
  listRowHeight: 32,
  menuHighlight: "accent",
  menuSelectedMark: "check",
  menuRowHeight: { pointer: 28, touch: 40 },
  glassSheen: {
    clear: {
      light:
        "inset 0 1.5px 1px oklch(1 0 0 / 0.92), inset 0 -1.5px 1px oklch(1 0 0 / 0.42), inset 0 0 24px oklch(1 0 0 / 0.28)",
      dark: "inset 0 1px 0.5px oklch(1 0 0 / 0.34), inset 0 -1px 0.5px oklch(1 0 0 / 0.12), inset 0 0 20px oklch(1 0 0 / 0.08)",
    },
    regular: {
      light: "inset 0 1px 0 oklch(1 0 0 / 0.88), inset 0 -1px 0 oklch(1 0 0 / 0.32)",
      dark: "inset 0 1px 0 oklch(1 0 0 / 0.22), inset 0 -1px 0 oklch(1 0 0 / 0.06)",
    },
  },
  switch: {
    style: "default",
    thumbInteraction: "subtle",
    sizes: {
      pointer: [36, 20, 16, 16],
      touch: [44, 24, 20, 20],
    },
  },
  slider: {
    style: "default",
    thumbInteraction: "scale",
    sizes: {
      pointer: { track: 4, thumbW: 16, thumbH: 16 },
      touch: { track: 6, thumbW: 22, thumbH: 22 },
    },
  },
  choice: {
    borderlessUnchecked: false,
    radioFilledChecked: false,
    radioDotInteraction: "none",
    checkboxBox: { pointer: 16, touch: 20, radiusPointer: 4, radiusTouch: 5 },
    radioOuter: { pointer: 16, touch: 20, dotPointer: 7, dotTouch: 8 },
  },
  finishes: {
    filled: { light: { glass: 0.72 }, dark: { glass: 0.72 } },
  },
  glassFills: {
    light: {
      neutral: "oklch(0.86 0 0 / 0.4)",
      field: "oklch(0.88 0 0 / 0.5)",
      track: "oklch(0.9 0 0 / 0.4)",
      status: 0.7,
    },
    dark: {
      neutral: "oklch(0.38 0 0 / 0.36)",
      field: "oklch(0.3 0 0 / 0.4)",
      track: "oklch(0.1 0 0 / 0.5)",
      status: 0.7,
    },
  },
  faces: {
    well: {
      light: { shadow: "inset 0 1px 1px oklch(0 0 0 / 0.06)" },
      dark: { shadow: "inset 0 1px 1px oklch(0 0 0 / 0.22)" },
    },
    primary: {
      light: { rest: { shadow: "inset 0 1px 0 oklch(1 0 0 / 0.38), 0 1px 1px oklch(0 0 0 / 0.12)" } },
      dark: { rest: { shadow: "inset 0 1px 0 oklch(1 0 0 / 0.22), 0 1px 1px oklch(0 0 0 / 0.18)" } },
    },
    destructive: {
      light: { rest: { borderWidth: 0, border: "transparent" } },
      dark: { rest: { borderWidth: 0, border: "transparent" } },
    },
    secondary: {
      light: { rest: { borderWidth: 0, border: "transparent" } },
      dark: { rest: { borderWidth: 0, border: "transparent" } },
    },
    card: {
      light: { shadow: "0 1px 2px oklch(0 0 0 / 0.05)" },
      dark: { shadow: "0 1px 2px oklch(0 0 0 / 0.2)" },
    },
  },
};

/** The least height of a control under pointer sizing (compact included) and touch, and the least hit target. */
export const SIZE_FLOORS = { pointer: 20, touch: 32, hit: 44 } as const;
