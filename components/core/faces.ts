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

/** Reads a resolved length in points, or a weight. */
export const readNumber = (name: string) => Number(token(name as Parameters<typeof token>[0]));

/** Current light/dark appearance key. */
export const modeKey = (): "light" | "dark" => (colorScheme() === "dark" ? "dark" : "light");

/** Resolves a theme paint value supporting `"token:<name>"` indirection. */
function resolvePaint(value: string | undefined): string | undefined {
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
 * In high contrast the colors and shadows of a face give way to the plain tokens, which that mode makes stronger, and a
 * face that a theme leaves without a line gets one.
 */
function recipeToStyle(recipe: FaceRecipe | undefined, invalid = false): ViewStyle {
  if (!recipe) return {};
  const out: ViewStyle = {};
  if (isContrastHigh()) {
    if (recipe.borderWidth !== undefined) {
      out.borderWidth = Math.max(1, recipe.borderWidth);
      out.borderColor = readColor(invalid ? "destructive" : "border");
    }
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

/**
 * Platform host props for text inputs: the iOS keyboard follows the light or dark scheme, and may carry an accessory
 * view.
 */
export function inputHostProps(inputAccessoryViewID?: string): {
  ios: { keyboardAppearance: KeyboardAppearance; inputAccessoryViewID?: string };
} {
  return { ios: { keyboardAppearance: colorScheme() === "dark" ? "dark" : "light", inputAccessoryViewID } };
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

/** Width of every form of keyboard focus: ring, halo, frame and the line under a field. */
const focusWidth = () => readNumber("focus-ring-width");

/**
 * Keyboard `focusVisibleStyle` of a theme with `controls.focusStyle: "double"`: a `foreground` frame with a line of
 * `background` inside it, so that one of the two stands out on any color.
 */
export function focusRingStyle(invalid = false): ViewStyle {
  if (currentControls().focusStyle !== "double") return {};
  const outer = readColor(invalid ? "destructive" : "foreground");
  return { boxShadow: `0 0 0 1px ${readColor("background")}, 0 0 0 ${1 + focusWidth()}px ${outer}` };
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
  return {
    outlineStyle: "none",
    outlineWidth: focusWidth(),
    outlineOffset: style === "halo" ? 0 : -1,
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
      borderBottomWidth: focusWidth(),
      outlineStyle: "none",
      outlineWidth: 0,
    };
  }
  if (style === "underline") {
    return {
      borderBottomColor: tone,
      borderBottomWidth: focusWidth(),
      outlineStyle: "none",
      outlineWidth: 0,
    };
  }
  if (style === "halo") {
    const halo = scaleColorAlpha(tone, 0.5);
    return {
      borderColor: halo,
      // The light a theme gives the top edge goes with the rest of it.
      borderTopColor: halo,
      outlineStyle: "solid",
      outlineWidth: focusWidth(),
      outlineOffset: 0,
      outlineColor: halo,
    };
  }
  return {
    borderColor: tone,
    outlineStyle: "solid",
    outlineWidth: focusWidth(),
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

/** The edge of a quiet fill, which comes close to a gray backdrop: only high contrast draws one. */
export function quietEdge(): ViewStyle {
  return isContrastHigh() ? { borderWidth: 1, borderColor: readColor("border") } : {};
}

/** Colors of the knob of a switch or a slider, which high contrast keeps: it stands out by itself. */
export function knobFinish(): { fill?: string; border?: string; shadow?: string } {
  const { background, border, shadow } = currentControls().faces.knob?.[modeKey()] ?? {};
  return { fill: resolvePaint(background), border: resolvePaint(border), shadow };
}

/** What a destructive button shares with the main one: all but its colors, since it has its own. */
function withoutColors(face: InteractiveFace | undefined): InteractiveFace {
  const finish = (recipe: FaceRecipe | undefined): FaceRecipe => ({
    shadow: recipe?.shadow,
    opacity: recipe?.opacity,
  });
  return { rest: finish(face?.rest), hover: finish(face?.hover), active: finish(face?.active) };
}

/** The shadow in the track of a switch, a slider or a progress bar, or in the filled part of the last two. */
export function grooveFinish(filled = false): ViewStyle {
  const faces = currentControls().faces;
  return recipeToStyle((filled ? faces.grooveFill : faces.groove)?.[modeKey()]);
}

/**
 * What a theme gives a checkbox or radio over its classes, empty or filled, and a solid badge. The line of a filled
 * mark has the color of its fill, so it goes: the light would lie inside it.
 */
export function markFinish(filled: boolean): ViewStyle {
  const faces = currentControls().faces;
  const style = recipeToStyle((filled ? faces.mark : faces.empty)?.[modeKey()]);
  return filled && style.boxShadow ? { ...style, borderWidth: 0 } : style;
}

/** What a theme gives a choice card over its classes; one that is chosen has a face of its own where the theme says so. */
export function cardFinish(o: { chosen: boolean; invalid: boolean }): ViewStyle {
  const { card, cardChosen } = currentControls().faces;
  return recipeToStyle(((o.chosen && !o.invalid && cardChosen) || card)?.[modeKey()], o.invalid);
}

export type ControlInteractionKind =
  | "button-primary"
  | "button-secondary"
  | "button-ghost"
  | "button-destructive"
  | "select-trigger"
  | "segmented-track"
  | "segmented-plate"
  | "input";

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

function heldProps({ style, focusVisibleStyle }: ControlInteractionProps): ControlInteractionProps {
  const { backgroundColor: _, boxShadow: __, ...edge } = style ?? {};
  return { style: edge, focusVisibleStyle };
}

/**
 * Returns native state-style recipes (`style`, `hoverStyle`, `activeStyle`, `focusVisibleStyle`, `disabledStyle`)
 * directly from the active theme's `controls.faces` data. A `held` button stays down (its menu is open): a class gives
 * it one fill whatever the pointer does, and the line stays, so that nothing moves. It has no light or shadow, because
 * it is not raised; light on its darker fill would also look like a gap at the top. A `held` select trigger keeps the
 * fill it has at rest, so that it matches the list it opened.
 */
export function controlStateStyles(
  kind: ControlInteractionKind,
  opts?: { invalid?: boolean; readOnly?: boolean; held?: boolean },
): ControlInteractionProps {
  const mode = modeKey();
  const faces = currentControls().faces;
  const invalid = Boolean(opts?.invalid);
  const focusVisibleStyle = focusRingStyle(invalid);

  if (kind === "button-primary") {
    return interactiveProps(faces.primary?.[mode], invalid, focusVisibleStyle);
  }
  if (kind === "button-destructive") {
    return interactiveProps(withoutColors(faces.primary?.[mode]), invalid, focusVisibleStyle);
  }
  if (kind === "button-secondary") {
    const out = interactiveProps(faces.secondary?.[mode], invalid, focusVisibleStyle);
    const edged = { ...out, style: { ...out.style, ...quietEdge() } };
    return opts?.held ? heldProps(edged) : edged;
  }
  const field = recipeToStyle(faces.field?.[mode], invalid);
  if (kind === "select-trigger") {
    const out = interactiveProps(faces.trigger?.[mode], invalid, focusVisibleStyle);
    const style = { ...field, ...out.style };
    return opts?.held ? { style, focusVisibleStyle } : { ...out, style };
  }
  if (kind === "button-ghost") {
    const out = interactiveProps(faces.ghost?.[mode], invalid, focusVisibleStyle);
    return opts?.held ? heldProps(out) : out;
  }
  if (kind === "segmented-track") {
    const s = recipeToStyle(faces.segmentedTrack?.[mode]);
    return Object.keys(s).length ? { style: s } : {};
  }
  if (kind === "segmented-plate") {
    const s = recipeToStyle(faces.segmentedPlate?.[mode]);
    return Object.keys(s).length ? { style: s } : {};
  }
  if (kind === "input") {
    if (opts?.readOnly) return {};
    // It stands in the same column as triggers, so the pointer gives it their fill.
    const { backgroundColor } = recipeToStyle(faces.trigger?.[mode]?.hover);
    const hovers = backgroundColor !== undefined && fieldHovers(currentControls());
    return { style: field, ...(hovers ? { hoverStyle: { backgroundColor } } : {}) };
  }
  return { focusVisibleStyle };
}
