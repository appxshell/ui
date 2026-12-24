// Control surface recipes, keyboard focus frames, field focus-within borders,
// input host props, and optional native mobile controls adapter registration.
// Every color, bevel edge, shadow and focus frame is read directly from resolved theme data.

import {
  colorScheme,
  type JSX,
  type KeyboardAppearance,
  type Signal,
  signal,
  type StyleProp,
  token,
  type ViewProps,
  type ViewRef,
  type ViewStyle,
} from "nsh";

import type { FaceRecipe, InteractiveFace } from "../../theme";
import { currentControls } from "./theme";

/** In-app drag-and-drop props picked directly from NSH `ViewProps`. */
export type DragDropProps = Pick<
  ViewProps,
  "dragValue" | "dragPreview" | "canDrop" | "onDragEnter" | "onDragOver" | "onDragLeave" | "onDrop"
>;

/** External OS file / link drop props picked directly from NSH `ViewProps`. */
export type FileDropProps = Pick<ViewProps, "onFileDragEnter" | "onFileDragLeave" | "onFileDrop">;

/** Hands `node` to a component's `ref` prop, when the component also keeps the node itself. */
export function setRef<T>(ref: T | ((node: T) => void) | undefined, node: T): void {
  // A `ref` prop holds a signal, or the function NSH makes of a variable, field or callback.
  if (typeof ref !== "function") return;
  if ("set" in ref) (ref as unknown as Signal<T>).set(node);
  else (ref as (node: T) => void)(node);
}

/** Reads a resolved CSS token value from NSH. */
export const readColor = (name: string) => String(token(name as Parameters<typeof token>[0]));

/** Current light/dark appearance key. */
export const modeKey = (): "light" | "dark" => (colorScheme() === "dark" ? "dark" : "light");

/** Resolves a theme paint value supporting `"token:<name>"` indirection. */
export function resolvePaint(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return value.startsWith("token:") ? readColor(value.slice(6)) : value;
}

/**
 * Scales the alpha channel of a resolved runtime color string returned by NSH `token()`. Supports both `oklch(...)` and
 * NSH's resolved `#rrggbb[aa]` runtime output format.
 */
export function scaleColorAlpha(color: string, factor: number): string {
  const trimmed = color.trim();
  const oklch = /^oklch\(\s*([^/)]+?)(?:\s*\/\s*([0-9.]+%?))?\s*\)$/i.exec(trimmed);
  if (oklch?.[1]) {
    const channels = oklch[1].trim();
    const rawA = oklch[2];
    const baseA = rawA ? (rawA.endsWith("%") ? Number.parseFloat(rawA) / 100 : Number.parseFloat(rawA)) : 1;
    const nextA = Math.round(Math.min(1, Math.max(0, baseA * factor)) * 1000) / 1000;
    return `oklch(${channels} / ${nextA})`;
  }
  const hex = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(trimmed);
  if (!hex) return color;
  const baseA = hex[2] ? Number.parseInt(hex[2], 16) / 255 : 1;
  const nextA = Math.round(Math.min(1, Math.max(0, baseA * factor)) * 255)
    .toString(16)
    .padStart(2, "0");
  return `#${hex[1]}${nextA}`;
}

/**
 * Sets the absolute alpha channel (`0..1`) of a resolved runtime color string returned by NSH `token()`, keeping its
 * hue/chroma/lightness intact across `oklch(...)` and `#rrggbb[aa]` outputs.
 */
export function setColorAlpha(color: string, alpha: number): string {
  const clamped = Math.min(1, Math.max(0, alpha));
  const trimmed = color.trim();
  const oklch = /^oklch\(\s*([^/)]+?)(?:\s*\/\s*[0-9.]+%?)?\s*\)$/i.exec(trimmed);
  if (oklch?.[1]) {
    const nextA = Math.round(clamped * 1000) / 1000;
    return `oklch(${oklch[1].trim()} / ${nextA})`;
  }
  const hex = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(trimmed);
  if (!hex) return color;
  const nextA = Math.round(clamped * 255)
    .toString(16)
    .padStart(2, "0");
  return `#${hex[1]}${nextA}`;
}

function recipeToStyle(recipe: FaceRecipe | undefined, invalid = false): ViewStyle {
  if (!recipe) return {};
  const out: ViewStyle = {};
  if (recipe.background !== undefined) out.backgroundColor = resolvePaint(recipe.background);
  if (recipe.borderWidth !== undefined) out.borderWidth = recipe.borderWidth;
  if (recipe.border !== undefined) out.borderColor = invalid ? readColor("destructive") : resolvePaint(recipe.border);
  if (recipe.borderTop !== undefined)
    out.borderTopColor = invalid ? readColor("destructive") : resolvePaint(recipe.borderTop);
  if (recipe.borderBottom !== undefined)
    out.borderBottomColor = invalid ? readColor("destructive") : resolvePaint(recipe.borderBottom);
  if (recipe.shadow !== undefined) out.boxShadow = recipe.shadow;
  if (recipe.opacity !== undefined) out.opacity = recipe.opacity;
  return out;
}

/** Platform host props for text inputs (syncs iOS keyboard appearance to active light/dark color scheme). */
export function inputHostProps(): { ios: { keyboardAppearance: KeyboardAppearance } } {
  return { ios: { keyboardAppearance: colorScheme() === "dark" ? "dark" : "light" } };
}

/**
 * Structural adapter contract for optional OS-native mobile controls (e.g. `nsh-system-controls`). Keeping this
 * structural instead of importing `nsh-system-controls` directly preserves zero native dependencies inside `xshell-ui`
 * so desktop/web apps build cleanly without installing it (M0).
 */
export type NativeControlsAdapter = {
  Switch?: (props: {
    checked?: boolean;
    disabled?: boolean;
    ref?: ViewRef | ((ref: ViewRef) => void);
    accessibilityLabel?: string | null;
    accessibilityHint?: string;
    accessibilityDescribedBy?: ViewRef | null;
    testID?: string;
    style?: StyleProp<ViewStyle>;
    onChange?: (event: { checked: boolean }) => void;
  }) => JSX.Element;
  SegmentedControl?: (props: {
    items?: { title: string; icon?: string | null; disabled?: boolean }[];
    selectedIndex?: number;
    disabled?: boolean;
    accessibilityLabel?: string;
    testID?: string;
    style?: StyleProp<ViewStyle>;
    onChange?: (event: { index: number }) => void;
  }) => JSX.Element;
  DateTimePicker?: (props: {
    mode?: "date" | "time" | "dateTime";
    value?: string | null;
    min?: string | null;
    max?: string | null;
    minuteInterval?: number;
    disabled?: boolean;
    accessibilityLabel?: string | null;
    accessibilityDescribedBy?: ViewRef | null;
    accessibilityState?: { invalid?: boolean; disabled?: boolean };
    testID?: string;
    class?: string;
    style?: StyleProp<ViewStyle>;
    onChange?: (event: { value: string }) => void;
  }) => JSX.Element;
};

const nativeControlsMod = signal<NativeControlsAdapter | null>(null);

/** Registers an optional native mobile controls adapter (for example `import("nsh-system-controls")`). */
export function registerNativeControls(adapter: NativeControlsAdapter | null): void {
  nativeControlsMod.set(adapter);
}

/** Registered native mobile controls adapter when provided by the host app, or null otherwise. */
export const nativeControlsModule = () => nativeControlsMod();

/** Active primary accent color string for native system controls (`accentColor`). */
export function primaryAccentColor(): string {
  return readColor("primary");
}

/** Corner curve driven explicitly by `controls.cornerCurve`. */
export function cornerCurve(): "circular" | "continuous" {
  return currentControls().cornerCurve;
}

/**
 * Keyboard `focusVisibleStyle` override for themes declaring `controls.focusStyle === "double"`, reading inner/outer
 * colors directly from `controls.focusDouble` (with `token:` palette resolution).
 */
export function focusRingStyle(invalid = false): ViewStyle {
  const ctl = currentControls();
  if (ctl.focusStyle !== "double") return {};
  const pair = ctl.focusDouble?.[modeKey()];
  if (!pair) return {};
  const inner = resolvePaint(pair.inner) ?? readColor("background");
  const outer = invalid ? readColor("destructive") : (resolvePaint(pair.outer) ?? readColor("foreground"));
  return {
    boxShadow: `0 0 0 1px ${inner}, 0 0 0 3px ${outer}`,
  };
}

/**
 * Resting invisible outline seeded with the active focus hue at near-zero alpha so NSH never interpolates from default
 * black `currentColor` on the first focus frame.
 */
export function fieldRestRingStyle(invalid = false, readOnly = false): ViewStyle {
  if (readOnly) return { outlineStyle: "none", outlineWidth: 0 };
  const style = currentControls().focusStyle;
  if (style === "double" || style === "underline") {
    return { outlineStyle: "none", outlineWidth: 0 };
  }
  const tone = invalid ? readColor("destructive") : readColor("primary-ink");
  const isHalo = style === "halo";
  return {
    outlineStyle: "none",
    outlineWidth: isHalo ? 3 : 2,
    outlineOffset: isHalo ? 0 : -1,
    outlineColor: scaleColorAlpha(tone, 0.004),
  };
}

/**
 * Field container `focusWithinStyle` aligned with `shadcn-nsh`'s `fieldFocusEdge`: a field's focus tone is always
 * `destructive` when invalid, otherwise `primary-ink` (never muted grey `ring`). Written as `focusWithinStyle` so it
 * cleanly overrides resting inline border colors across every theme.
 */
export function fieldFocusWithinStyle(invalid = false, readOnly = false): ViewStyle {
  if (readOnly) return {};
  const style = currentControls().focusStyle;
  const tone = invalid ? readColor("destructive") : readColor("primary-ink");

  if (style === "double") {
    return {
      backgroundColor: readColor("card"),
      borderBottomColor: tone,
      borderBottomWidth: 2,
      outlineStyle: "none",
      outlineWidth: 0,
    };
  }
  if (style === "underline") {
    return {
      borderBottomColor: tone,
      borderBottomWidth: 2,
      outlineStyle: "none",
      outlineWidth: 0,
    };
  }
  if (style === "halo") {
    const halo = scaleColorAlpha(tone, 0.5);
    return {
      borderColor: halo,
      outlineStyle: "solid",
      outlineWidth: 3,
      outlineOffset: 0,
      outlineColor: halo,
    };
  }
  return {
    borderColor: tone,
    outlineStyle: "solid",
    outlineWidth: 2,
    outlineOffset: -1,
    outlineColor: tone,
  };
}

/** Native text input caret and selection highlight colors in the active theme's `primary-ink` accent. */
export function fieldInputColors(): { caretColor: string; selectionColor: string } {
  const ink = readColor("primary-ink");
  return { caretColor: ink, selectionColor: ink };
}

export type ControlElevationKind = "button-primary" | "button-secondary" | "button-outline" | "well" | "card";

/** Surface elevation & bevel stroke read directly from the active theme's `controls.faces`. */
export function controlElevation(kind: ControlElevationKind): ViewStyle {
  const mode = modeKey();
  const faces = currentControls().faces;
  if (kind === "well") return recipeToStyle(faces?.well?.[mode]);
  if (kind === "card") return recipeToStyle(faces?.card?.[mode]);
  if (kind === "button-primary") return recipeToStyle(faces?.primary?.[mode]?.rest);
  if (kind === "button-secondary") return recipeToStyle(faces?.secondary?.[mode]?.rest);
  return recipeToStyle(faces?.outline?.[mode]?.rest);
}

export type ControlInteractionKind =
  | "button-primary"
  | "button-secondary"
  | "button-outline"
  | "button-ghost"
  | "button-destructive"
  | "toggle"
  | "select-trigger"
  | "list-row"
  | "segmented-track"
  | "segmented-plate"
  | "text-field"
  | "text-field-soft";

export type ControlInteractionProps = {
  style?: ViewStyle;
  hoverStyle?: ViewStyle;
  activeStyle?: ViewStyle;
  focusVisibleStyle?: ViewStyle;
  disabledStyle?: ViewStyle;
};

function interactiveProps(
  face: InteractiveFace | undefined,
  invalid: boolean,
  focusVisibleStyle: ViewStyle,
): ControlInteractionProps {
  const rest = recipeToStyle(face?.rest, invalid);
  const hover = recipeToStyle(face?.hover, false);
  const active = recipeToStyle(face?.active, false);
  const disabled = recipeToStyle(face?.disabled, false);
  const hasKeys = (s: ViewStyle) => Object.keys(s).length > 0;
  return {
    ...(hasKeys(rest) ? { style: rest } : {}),
    ...(hasKeys(hover) ? { hoverStyle: hover } : {}),
    ...(hasKeys(active) ? { activeStyle: active } : {}),
    ...(hasKeys(disabled) ? { disabledStyle: disabled } : {}),
    focusVisibleStyle,
  };
}

/**
 * Returns native state-style recipes (`style`, `hoverStyle`, `activeStyle`, `focusVisibleStyle`, `disabledStyle`)
 * directly from the active theme's `controls.faces` data.
 */
export function controlStateStyles(
  kind: ControlInteractionKind,
  opts?: { invalid?: boolean; readOnly?: boolean; expanded?: boolean },
): ControlInteractionProps {
  const mode = modeKey();
  const faces = currentControls().faces;
  const invalid = Boolean(opts?.invalid);
  const focusVisibleStyle = focusRingStyle(invalid);

  if (kind === "button-primary") {
    return interactiveProps(faces?.primary?.[mode], invalid, focusVisibleStyle);
  }
  if (kind === "button-destructive") {
    return interactiveProps(faces?.destructive?.[mode], invalid, focusVisibleStyle);
  }
  if (kind === "button-secondary") {
    return interactiveProps(faces?.secondary?.[mode], invalid, focusVisibleStyle);
  }
  if (kind === "button-outline" || kind === "toggle" || kind === "select-trigger") {
    const out = interactiveProps(faces?.outline?.[mode], invalid, focusVisibleStyle);
    if (kind === "select-trigger" && !out.style) {
      const well = recipeToStyle(faces?.well?.[mode]);
      if (Object.keys(well).length > 0) return { ...out, style: well };
    }
    return out;
  }
  if (kind === "button-ghost") {
    return interactiveProps(faces?.ghost?.[mode], invalid, focusVisibleStyle);
  }
  if (kind === "list-row") {
    return interactiveProps(faces?.listRow?.[mode], invalid, focusVisibleStyle);
  }
  if (kind === "segmented-track") {
    const s = recipeToStyle(faces?.segmentedTrack?.[mode]);
    return Object.keys(s).length ? { style: s } : {};
  }
  if (kind === "segmented-plate") {
    const s = recipeToStyle(faces?.segmentedPlate?.[mode]);
    return Object.keys(s).length ? { style: s } : {};
  }
  if (kind === "text-field") {
    if (opts?.readOnly) return {};
    const tf = recipeToStyle(faces?.textField?.[mode], invalid);
    if (Object.keys(tf).length > 0) return { style: tf };
    const well = recipeToStyle(faces?.well?.[mode]);
    return Object.keys(well).length ? { style: well } : {};
  }
  if (kind === "text-field-soft") {
    const s = recipeToStyle(faces?.textFieldSoft?.[mode]);
    return Object.keys(s).length ? { style: s } : {};
  }
  return { focusVisibleStyle };
}
