// The theme and style a window shows, applied once and followed live: Runtime resolution, steps 1 to 7
// of docs/design/tokens-and-themes.md. The resolved cssVars go to NSH's `setTheme`; what cssVars cannot
// hold (layers, motion, controls, contrastHigh) is split into fine-grained signals updated inside one
// `batch()` with equality skipping so color/theme switches never trigger redundant full-tree work.

import { accentColor, batch, context, platform, setTheme, signal, untracked, type ViewRef } from "nsh";

import {
  type Accent,
  BUILT_INS,
  defaultTheme,
  type ResolvedTheme,
  resolveTheme,
  type ThemeFile,
  type WindowBackdrop,
} from "../../theme";
import { BASE_CONTROLS, BASE_LAYERS, BASE_MOTION, type ResolvedControls } from "../../theme/base";

export type ApplyOptions = {
  /** The app's accent: under Shell UI, the shell's product color. */
  accent?: Accent;
  /** Increase Contrast. NSH exposes no such setting yet, so apps pass it when they know it. */
  contrastHigh?: boolean;
  /** Override pointer vs touch sizing (for example an iPad switching when a keyboard attaches). */
  touch?: boolean;
  /**
   * Allow OS-native mobile controls (`nsh-system-controls`: UISegmentedControl, UISwitch, UIDatePicker / Android
   * counterparts) when the active theme matches the current mobile host OS (Apple on iOS, Material on Android).
   * Defaults to `true`. Non-matching themes (Shell UI, WinUI, or cross-platform previews) always render custom themed
   * controls.
   */
  nativeControls?: boolean;
};

/** The resolved cssVars in the shape `setTheme` types: every section without empty entries. */
function toNsh(resolved: ResolvedTheme): Parameters<typeof setTheme>[0] {
  const clean = (section: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(section).filter(([, v]) => v !== undefined));
  const { theme, light, dark } = resolved.cssVars;
  return { cssVars: { theme: clean(theme), light: clean(light), dark: clean(dark) } } as Parameters<typeof setTheme>[0];
}

type CachedEntry = {
  readonly resolved: ResolvedTheme;
  readonly nsh: Parameters<typeof setTheme>[0];
  readonly nshKey: string;
  readonly controlsKey: string;
  readonly motionKey: string;
  readonly layersKey: string;
};

const RESOLVE_CACHE = new WeakMap<ThemeFile, Map<string, CachedEntry>>();
const MAX_ENTRIES_PER_FILE = 32;

const defaultTouch = () => platform.idiom === "phone" || platform.idiom === "pad";

const DEFAULT_LAYERS = Object.fromEntries(
  Object.entries(BASE_LAYERS).map(([k, v]) => [k, { material: "none" as const, ...v }]),
) as ResolvedTheme["layers"];

const current = signal<ResolvedTheme | null>(null);
const controlsSignal = signal<ResolvedControls>(BASE_CONTROLS);
const motionSignal = signal<ResolvedTheme["motion"]>(BASE_MOTION);
const layersSignal = signal<ResolvedTheme["layers"]>(DEFAULT_LAYERS);
const windowBackdropSignal = signal<WindowBackdrop>("none");
const contrastHighSignal = signal(false);
const touchSizingSignal = signal(defaultTouch());
const nativeControlsSignal = signal(false);

let lastNshKey = "";
let lastControlsKey = "";
let lastMotionKey = "";
let lastLayersKey = "";

export type NativeControlKind = "switch" | "segmented" | "datetime";

/** The resolved theme the window shows, or null before `applyTheme`. */
export const currentTheme = () => current();

/** Resolved explicit control archetypes, metrics and state-face recipes from the active theme. */
export const currentControls = () => controlsSignal();

/** Resolved motion timings, springs and enter presets from the active theme. */
export const currentMotion = () => motionSignal();

/** Resolved per-layer material/border/shadow settings from the active theme. */
export const currentLayers = () => layersSignal();

/** Resolved window-level backdrop setting from the active theme. */
export const currentWindowBackdrop = () => windowBackdropSignal();

/** Whether Increase Contrast is currently active. */
export const isContrastHigh = () => contrastHighSignal();

/** Whether touch (phone/pad) sizing is currently active. */
export const isTouchSizing = () => touchSizingSignal();

/** Whether OS-native mobile controls are requested and supported on the current host. */
export function useNativeControl(kind: NativeControlKind): boolean {
  if (!nativeControlsSignal() || platform.idiom === "terminal") return false;
  if (kind === "segmented") return platform.os === "ios";
  return platform.os === "ios" || platform.os === "android";
}

/** Whether the current host platform can render any native mobile controls (`nsh-system-controls`). */
export const hasNativeControlHost = () =>
  (platform.os === "ios" || platform.os === "android") && platform.idiom !== "terminal";

export type FieldContextValue = {
  invalid: () => boolean;
  disabled: () => boolean;
  describedBy: () => ViewRef | null;
};

/** Context propagated by `<Field>` so child form controls inherit `invalid`, `disabled` and `accessibilityDescribedBy`. */
export const FieldContext = context<FieldContextValue | null>(null);

/**
 * Foreground color token name inherited by Canvas-drawn child glyphs (`Icon`, `Spinner`) inside filled or tinted
 * controls (`Button`, `IconButton`), keeping icons strictly in sync with the control's own label color (e.g.
 * `primary-foreground` vs `destructive-foreground`).
 */
export const ForegroundTokenContext = context<(() => string) | null>(null);

/**
 * System accent color applies only when the active theme is this host's own platform theme. Previewing or selecting
 * WinUI or Material on macOS must show that theme's own palette, not macOS blue.
 */
function matchesHostPlatform(file: ThemeFile): boolean {
  if (file.ui.kind !== "platform") return false;
  if (file.ui.platform === "apple") return platform.os === "macos" || platform.os === "ios";
  if (file.ui.platform === "windows") return platform.os === "windows";
  if (file.ui.platform === "android") return platform.os === "android";
  return false;
}

function resolveCached(
  file: ThemeFile,
  accent: Accent | undefined,
  contrastHigh: boolean,
  touch: boolean,
  systemAccent: string | null,
): CachedEntry {
  const key = `${accent?.light ?? ""}|${accent?.dark ?? ""}|${contrastHigh ? 1 : 0}|${touch ? 1 : 0}|${systemAccent ?? ""}`;
  let byOpts = RESOLVE_CACHE.get(file);
  if (!byOpts) {
    byOpts = new Map();
    RESOLVE_CACHE.set(file, byOpts);
  }
  const hit = byOpts.get(key);
  if (hit) return hit;

  const resolved = resolveTheme(file, {
    builtins: BUILT_INS,
    accent,
    contrastHigh,
    touch,
    systemAccent,
  });
  const nsh = toNsh(resolved);
  const entry: CachedEntry = {
    resolved,
    nsh,
    nshKey: JSON.stringify(nsh),
    controlsKey: JSON.stringify(resolved.controls),
    motionKey: JSON.stringify(resolved.motion),
    layersKey: JSON.stringify(resolved.layers),
  };
  if (byOpts.size >= MAX_ENTRIES_PER_FILE) {
    const oldest = byOpts.keys().next().value;
    if (oldest !== undefined) byOpts.delete(oldest);
  }
  byOpts.set(key, entry);
  return entry;
}

function effectiveWindowBackdrop(resolved: ResolvedTheme, contrastHigh: boolean): WindowBackdrop {
  if (contrastHigh || platform.idiom === "terminal") return "none";
  if (platform.os !== "windows" && platform.os !== "macos") return "none";
  const requested = resolved.window.backdrop ?? "none";
  if (requested === "none") return "none";
  if (resolved.platform === "windows" && platform.os !== "windows") return "none";
  if (resolved.platform === "apple" && platform.os !== "macos") return "none";
  if (resolved.platform === "android") return "none";
  return requested;
}

/**
 * Applies a theme (the platform's default when none is given) and its style to the app. Call it again to switch;
 * components follow without remounting, coalesced into a single reactive `batch()`.
 */
export function applyTheme(file: ThemeFile = defaultTheme(platform.os), options: ApplyOptions = {}): ResolvedTheme {
  // Untracked: a component that applies a theme in its body must not re-run when what it read moves.
  return untracked(() => {
    const contrastHigh = options.contrastHigh ?? false;
    const touch = options.touch ?? defaultTouch();
    const supportsNativeControls = hasNativeControlHost() && matchesHostPlatform(file);
    const nativeControls = (options.nativeControls ?? true) && supportsNativeControls;
    const sysAccent = matchesHostPlatform(file) ? accentColor() : null;
    const entry = resolveCached(file, options.accent, contrastHigh, touch, sysAccent);
    const { resolved } = entry;
    const nextBackdrop = effectiveWindowBackdrop(resolved, contrastHigh);

    batch(() => {
      if (entry.nshKey !== lastNshKey) {
        lastNshKey = entry.nshKey;
        setTheme(entry.nsh);
      }
      if (contrastHighSignal() !== contrastHigh) contrastHighSignal.set(contrastHigh);
      if (touchSizingSignal() !== touch) touchSizingSignal.set(touch);
      if (nativeControlsSignal() !== nativeControls) nativeControlsSignal.set(nativeControls);
      if (entry.controlsKey !== lastControlsKey) {
        lastControlsKey = entry.controlsKey;
        controlsSignal.set(resolved.controls);
      }
      if (entry.motionKey !== lastMotionKey) {
        lastMotionKey = entry.motionKey;
        motionSignal.set(resolved.motion);
      }
      if (entry.layersKey !== lastLayersKey) {
        lastLayersKey = entry.layersKey;
        layersSignal.set(resolved.layers);
      }
      if (windowBackdropSignal() !== nextBackdrop) {
        windowBackdropSignal.set(nextBackdrop);
      }
      if (current() !== resolved) current.set(resolved);
    });
    return resolved;
  });
}
