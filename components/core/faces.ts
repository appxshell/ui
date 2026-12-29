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

import type { FaceRecipe, GlassFills, InteractiveFace } from "../../theme";
import { formatOklch, mix, type Rgba, toOklch } from "../../theme/color";
import { fieldHovers } from "./classes";
import { currentControls, isContrastHigh } from "./theme";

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

/** Reads a resolved length token in points. */
export const readPx = (name: string, fallback: number): number => {
  const n = Number.parseFloat(String(token(name as Parameters<typeof token>[0])));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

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

/**
 * `top` made denser, up to `alpha`, in the tone it has over `layer`: mixed in sRGB, as the renderer lays one over the
 * other.
 */
export function denserOver(top: Rgba, layer: Rgba, alpha: number): string {
  const tone = mix({ ...top, a: 1 }, layer, top.a / alpha, "srgb");
  return setColorAlpha(formatOklch(toOklch({ ...tone, a: 1 })), alpha);
}

/** In high contrast the colors and shadows of a face give way to the plain tokens, which that mode makes stronger. */
function recipeToStyle(recipe: FaceRecipe | undefined, invalid = false): ViewStyle {
  if (!recipe) return {};
  const out: ViewStyle = {};
  if (isContrastHigh()) {
    if (recipe.borderWidth !== undefined) out.borderWidth = recipe.borderWidth;
    if (recipe.opacity !== undefined) out.opacity = recipe.opacity;
    return out;
  }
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

/** From this radius up a corner is a capsule's, whose ends are true arcs under every theme. */
const CAPSULE_RADIUS = 999;

/** Corner curve driven explicitly by `controls.cornerCurve`. Pass the radius of a shape that may be a capsule. */
export function cornerCurve(radius = 0): "circular" | "continuous" {
  return radius >= CAPSULE_RADIUS ? "circular" : currentControls().cornerCurve;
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

/**
 * The same focus for a control that opens a list or a calendar (`focusVisibleStyle`): it stands in the same column as
 * text fields. Only a theme with a double frame gives it that of a button, as WinUI does.
 */
export function fieldTriggerFocusStyle(invalid = false): ViewStyle {
  return currentControls().focusStyle === "double" ? focusRingStyle(invalid) : fieldFocusWithinStyle(invalid);
}

/** Native text input caret and selection highlight colors in the active theme's `primary-ink` accent. */
export function fieldInputColors(): { caretColor: string; selectionColor: string } {
  const ink = readColor("primary-ink");
  return { caretColor: ink, selectionColor: ink };
}

/** The bevel of a control in the color of its role, in the theme's shared finish. */
export function filledFinish(): ViewStyle {
  const shadow = currentControls().finishes?.filled?.[modeKey()]?.shadow;
  return shadow === undefined || isContrastHigh() ? {} : { boxShadow: shadow };
}

/** The edge of a quiet fill, which comes close to a gray backdrop: only high contrast draws one. */
export function quietEdge(): ViewStyle {
  return isContrastHigh() ? { borderWidth: 1, borderColor: readColor("border") } : {};
}

/** The finish of a large track or plate. High contrast draws the plain tokens instead. */
function partFinishStyle(name: "track" | "knob"): ViewStyle {
  const { background, border, shadow } = currentControls().finishes?.[name]?.[modeKey()] ?? {};
  return recipeToStyle({ background, border, shadow });
}

/** Colors of a small track or knob, which high contrast keeps: they stand out by themselves. */
export function smallPartFinish(name: "track" | "knob"): { fill?: string; border?: string; shadow?: string } {
  const { small, border, shadow } = currentControls().finishes?.[name]?.[modeKey()] ?? {};
  return { fill: resolvePaint(small), border: resolvePaint(border), shadow };
}

/** Paint of the groove of a slider or a progress bar. */
export function grooveFill(): ViewStyle {
  const { fill } = smallPartFinish("track");
  return fill ? { backgroundColor: fill } : {};
}

/** Opacity of a role color at the edge of real glass. */
export function filledEdgeOpacity(): number {
  return currentControls().finishes?.filled?.[modeKey()]?.glass ?? 1;
}

/** What fills real glass under a control without a role color. */
export function glassFills(): GlassFills {
  return currentControls().glassFills?.[modeKey()] ?? {};
}

/** Adds a finish to the resting style of a face. */
function withFinish(props: ControlInteractionProps, finish: ViewStyle): ControlInteractionProps {
  return Object.keys(finish).length > 0 ? { ...props, style: { ...props.style, ...finish } } : props;
}

type ControlElevationKind = "button-primary" | "button-secondary" | "well" | "card";

/** Surface elevation & bevel stroke read directly from the active theme's `controls.faces`. */
export function controlElevation(kind: ControlElevationKind): ViewStyle {
  const mode = modeKey();
  const faces = currentControls().faces;
  if (kind === "well") return recipeToStyle(faces?.well?.[mode]);
  if (kind === "card") return recipeToStyle(faces?.card?.[mode]);
  if (kind === "button-primary") return recipeToStyle(faces?.primary?.[mode]?.rest);
  return recipeToStyle(faces?.secondary?.[mode]?.rest);
}

export type ControlInteractionKind =
  | "button-primary"
  | "button-secondary"
  | "button-ghost"
  | "button-destructive"
  | "select-trigger"
  | "list-row"
  | "segmented-track"
  | "segmented-plate"
  | "text-field";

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
 * directly from the active theme's `controls.finishes` and `controls.faces` data.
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
    return withFinish(interactiveProps(faces?.primary?.[mode], invalid, focusVisibleStyle), filledFinish());
  }
  if (kind === "button-destructive") {
    return withFinish(interactiveProps(faces?.destructive?.[mode], invalid, focusVisibleStyle), filledFinish());
  }
  if (kind === "button-secondary") {
    return withFinish(interactiveProps(faces?.secondary?.[mode], invalid, focusVisibleStyle), quietEdge());
  }
  if (kind === "select-trigger") {
    const out = interactiveProps(faces?.trigger?.[mode], invalid, focusVisibleStyle);
    const well = recipeToStyle(faces?.well?.[mode]);
    return !out.style && Object.keys(well).length > 0 ? { ...out, style: well } : out;
  }
  if (kind === "button-ghost") {
    return interactiveProps(faces?.ghost?.[mode], invalid, focusVisibleStyle);
  }
  if (kind === "list-row") {
    return interactiveProps(faces?.listRow?.[mode], invalid, focusVisibleStyle);
  }
  if (kind === "segmented-track") {
    const s = { ...partFinishStyle("track"), ...recipeToStyle(faces?.segmentedTrack?.[mode]) };
    return Object.keys(s).length ? { style: s } : {};
  }
  if (kind === "segmented-plate") {
    const s = { ...partFinishStyle("knob"), ...recipeToStyle(faces?.segmentedPlate?.[mode]) };
    return Object.keys(s).length ? { style: s } : {};
  }
  if (kind === "text-field") {
    if (opts?.readOnly) return {};
    const own = recipeToStyle(faces?.textField?.[mode], invalid);
    const style = Object.keys(own).length > 0 ? own : recipeToStyle(faces?.well?.[mode]);
    // It stands in the same column as triggers, so the pointer gives it their fill.
    const { backgroundColor } = recipeToStyle(faces?.trigger?.[mode]?.hover);
    const hovers = backgroundColor !== undefined && fieldHovers(currentControls());
    return {
      ...(Object.keys(style).length ? { style } : {}),
      ...(hovers ? { hoverStyle: { backgroundColor } } : {}),
    };
  }
  return { focusVisibleStyle };
}
