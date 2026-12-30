// The theme a window shows, applied once and followed live: Runtime resolution, steps 1 to 7
// of docs/design/tokens-and-themes.md. The resolved cssVars go to NSH's `setTheme`; what cssVars cannot
// hold (layers, motion, controls, contrastHigh) is split into fine-grained signals updated inside one
// `batch()` with equality skipping so color/theme switches never trigger redundant full-tree work.

import {
  accentColor,
  batch,
  cleanup,
  context,
  platform,
  reduceMotion,
  setColorScheme,
  setTheme,
  signal,
  untracked,
  type ViewRef,
} from "nsh";
import { Scrollbar, type ScrollbarTheme } from "nsh/base";
import { setLocale } from "nsh/i18n";

import {
  type Accent,
  APPLE,
  BUILT_INS,
  defaultTheme,
  LAYERS,
  MATERIAL,
  type ResolvedTheme,
  resolveTheme,
  SHELL_UI,
  type ThemeFile,
  WINUI,
} from "../../theme";
import { BASE_CONTROLS, BASE_LAYERS, BASE_MOTION, type ResolvedControls } from "../../theme/base";

export type AppearancePreference = "system" | "light" | "dark";
export type AccentPreference = "theme" | "system" | Accent;
/** An in-app choice: NSH exposes neither Increase Contrast nor Reduce Transparency, so there is no `"system"` to follow. */
export type ContrastPreference = "normal" | "high";
export type MotionPreference = "system" | "full" | "reduced" | "none";
/**
 * How large controls are and how much room they take. `"auto"` follows the device, `"comfortable"` is standard pointer
 * sizing, `"touch"` touch sizing. `"compact"` tightens pointer sizing; a phone or tablet keeps touch sizing under it.
 */
export type DensityPreference = "auto" | "compact" | "comfortable" | "touch";

/**
 * Serializable application-wide UI preferences covering appearance, theme & accent, locale, contrast, motion strength,
 * density and haptics. Safe to persist directly in `nsh/storage`.
 */
export type Preferences = {
  readonly appearance: AppearancePreference;
  readonly theme: string;
  readonly accent: AccentPreference;
  /**
   * `"system"` to follow the device, or a BCP-47 tag (e.g. `"zh-CN"`) to show the whole app in, as NSH `setLocale`
   * does.
   */
  readonly locale: string;
  readonly contrast: ContrastPreference;
  readonly motion: MotionPreference;
  readonly density: DensityPreference;
  readonly haptics: boolean;
};

/** Partial update accepted by `applyPreferences()`. */
export type PreferencesPatch = Partial<Preferences>;

export type ApplyPreferencesOptions = {
  /** Extra user themes resolvable by `preferences.theme` (by `ui.id` or `ui.name`). */
  themes?: readonly ThemeFile[];
  /** Forwarded to `applyTheme({ nativeControls })` (default `true`). */
  nativeControls?: boolean;
};

export const DEFAULT_PREFERENCES: Preferences = {
  appearance: "system",
  theme: "system",
  accent: "theme",
  locale: "system",
  contrast: "normal",
  motion: "system",
  density: "auto",
  haptics: true,
};

export type ApplyOptions = {
  /** The app's accent: under Shell UI, the shell's product color. It gets as deep as the label on it needs. */
  accent?: Accent;
  /** Draws `accent` exactly as given, as for the system's accent color. */
  exactAccent?: boolean;
  /** Increase Contrast. NSH exposes no such setting yet, so apps pass it when they know it. */
  contrastHigh?: boolean;
  /** Override pointer vs touch sizing (for example an iPad switching when a keyboard attaches). */
  touch?: boolean;
  /** Compact density: lower controls and rows, less padding. Touch sizing wins over it. */
  compact?: boolean;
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

/** Whether this is a phone or a tablet, however it is drawn. */
export const isTouchDevice = () => platform.idiom === "phone" || platform.idiom === "pad";

const DEFAULT_LAYERS = Object.fromEntries(
  LAYERS.map((layer) => [layer, { ...BASE_LAYERS[layer] }]),
) as ResolvedTheme["layers"];

const current = signal<ResolvedTheme | null>(null);
const controlsSignal = signal<ResolvedControls>(BASE_CONTROLS);
const motionSignal = signal<ResolvedTheme["motion"]>(BASE_MOTION);
const layersSignal = signal<ResolvedTheme["layers"]>(DEFAULT_LAYERS);
const contrastHighSignal = signal(false);
const touchSizingSignal = signal(isTouchDevice());
const compactSizingSignal = signal(false);
const nativeControlsSignal = signal(false);
const nativeControlsSupportedSignal = signal(false);

const preferencesSignal = signal<Preferences>(DEFAULT_PREFERENCES);
const motionPrefSignal = signal<MotionPreference>("system");
const hapticsPrefSignal = signal(true);
const densityPrefSignal = signal<DensityPreference>("auto");

let lastNshKey = "";
let lastControlsKey = "";
let lastMotionKey = "";
let lastLayersKey = "";
let thinScrollbar = false;
let lastAppearance: AppearancePreference | null = null;

type NativeControlKind = "switch" | "segmented" | "datetime";

/** The resolved theme the window shows, or null before `applyTheme`. */
export const currentTheme = () => current();

/** Resolved explicit control archetypes, metrics and state-face recipes from the active theme. */
export const currentControls = () => controlsSignal();

/** Resolved motion timings, springs and enter presets from the active theme. */
export const currentMotion = () => motionSignal();

/** Resolved per-layer blur and shadow settings from the active theme. */
export const currentLayers = () => layersSignal();

/** Whether the in-app high contrast preference is active. */
export const isContrastHigh = () => contrastHighSignal();

/** Whether touch (phone/pad) sizing is currently active. */
export const isTouchSizing = () => touchSizingSignal();

/** Whether compact density is drawn; never together with touch sizing. */
export const isCompactSizing = () => compactSizingSignal();

/** Serializable snapshot of the active UI preferences. */
export const currentPreferences = () => preferencesSignal();

/** Effective motion strength honoring `preferences.motion` and OS `reduceMotion()`. */
export const effectiveMotionMode = (): "full" | "reduced" | "none" => {
  const pref = motionPrefSignal();
  if (pref === "system") return reduceMotion() ? "none" : "full";
  return pref;
};

/** Whether mobile haptic feedback is enabled in preferences. */
export const isHapticsEnabled = () => hapticsPrefSignal();

/** Active density preference (`"auto" | "compact" | "comfortable" | "touch"`). */
export const currentDensity = () => densityPrefSignal();

/** Whether OS-native mobile controls are requested and supported on the current host. */
export function useNativeControl(kind: NativeControlKind): boolean {
  if (!nativeControlsSignal() || platform.idiom === "terminal") return false;
  if (kind === "segmented") return platform.os === "ios";
  return platform.os === "ios" || platform.os === "android";
}

/** Whether the current host platform can render any native mobile controls (`nsh-system-controls`). */
export const hasNativeControlHost = () =>
  (platform.os === "ios" || platform.os === "android") && platform.idiom !== "terminal";

/**
 * Whether the active theme draws with this host's native controls, whether or not `ApplyOptions.nativeControls` turns
 * them off: the host has some, and the theme is its own.
 */
export const supportsNativeControls = () => nativeControlsSupportedSignal();

/** What pressing a Field's label does to its control: toggles it, or focuses its element. */
export type FieldTarget = { press: () => void } | { element: () => { focus(): void } | null | undefined };

type FieldContextValue = {
  invalid: () => boolean;
  disabled: () => boolean;
  describedBy: () => ViewRef | null;
  label: () => string | undefined;
  register: (target: FieldTarget) => () => void;
};

/** Context propagated by `<Field>` so child form controls inherit `invalid`, `disabled` and `accessibilityDescribedBy`. */
export const FieldContext = context<FieldContextValue | null>(null);

/** What a control says of itself; the `Field` around it gives the rest. */
type FieldControlProps = {
  disabled?: boolean;
  invalid?: boolean;
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
};

/**
 * Joins a control to the `Field` around it, if any: its state, name and description, and what a press on its label
 * does.
 */
export function fieldControl(props: FieldControlProps, target?: FieldTarget) {
  const field = FieldContext();
  if (field && target) cleanup(field.register(target));
  return {
    disabled: () => Boolean(props.disabled || field?.disabled()),
    invalid: () => Boolean(props.invalid || field?.invalid()),
    describedBy: () => props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined,
    accessibleLabel: () => props.accessibilityLabel ?? field?.label(),
  };
}

/**
 * Foreground color token name inherited by Canvas-drawn child glyphs (`Icon`, `Spinner`) inside filled or tinted
 * controls (`Button`, `IconButton`), keeping icons strictly in sync with the control's own label color (e.g.
 * `primary-foreground` vs `destructive-foreground`).
 */
export const ForegroundTokenContext = context<(() => string) | null>(null);

/**
 * The direction of the `<Toolbar>` around a control, null outside one. There a button and a toggle are bare by default,
 * and the main color of a label says that a toggle is on. What opens from a toolbar is outside it.
 */
export const ToolbarContext = context<(() => "horizontal" | "vertical") | null>(null);

/**
 * Whether what is drawn here stands on a surface above the page: an overlay, a floating Panel or a Card. A Card there
 * is flat, since a second shadow would lift it off a surface it is part of.
 */
export const RaisedContext = context<() => boolean>(() => false);

/**
 * Whether the theme is this host's own platform theme: only then do the system's accent color and native controls
 * apply. Previewing or selecting WinUI or Material on macOS must show that theme's own palette, not macOS blue.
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
  exactAccent: boolean,
  contrastHigh: boolean,
  touch: boolean,
  compact: boolean,
  systemAccent: string | null,
): CachedEntry {
  const key = `${accent?.light ?? ""}|${accent?.dark ?? ""}|${exactAccent ? 1 : 0}|${contrastHigh ? 1 : 0}|${touch ? 1 : 0}|${compact ? 1 : 0}|${systemAccent ?? ""}`;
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
    exactAccent,
    contrastHigh,
    touch,
    compact,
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

const THUMB = "rounded-full bg-foreground/30 hover:bg-foreground/50 active:bg-foreground/50 motion-safe:transition-all";
const THIN_SCROLLBAR: ScrollbarTheme = {
  mode: "hover",
  motion: { idle: 1000, enter: 120, exit: 280 },
  minThumbLength: 32,
  vertical: {
    class: "absolute inset-y-0 end-0 w-3 items-end p-0.5",
    thumbClass: "w-1.5 group-hover:w-2 " + THUMB,
  },
  horizontal: {
    class: "absolute inset-x-0 bottom-0 h-3 items-end p-0.5",
    thumbClass: "h-1.5 group-hover:h-2 " + THUMB,
  },
};

/**
 * The bars of scroll views. macOS has thin ones of its own, which follow the user's "Show scroll bars", and touch and
 * high contrast need no quieter ones.
 */
function applyScrollbar(controls: ResolvedControls, contrastHigh: boolean): void {
  const thin = controls.scrollbar === "thin" && platform.os !== "macos" && !isTouchDevice() && !contrastHigh;
  if (thin === thinScrollbar) return;
  thinScrollbar = thin;
  Scrollbar.setTheme(thin ? THIN_SCROLLBAR : null);
}

/**
 * Applies a theme (the platform's default when none is given) to the app. Call it again to switch; components follow
 * without remounting, coalesced into a single reactive `batch()`.
 */
export function applyTheme(file: ThemeFile = defaultTheme(platform.os), options: ApplyOptions = {}): ResolvedTheme {
  // Untracked: a component that applies a theme in its body must not re-run when what it read moves.
  return untracked(() => {
    const contrastHigh = options.contrastHigh ?? false;
    const touch = options.touch ?? isTouchDevice();
    const compact = !touch && (options.compact ?? false);
    const ownPlatform = matchesHostPlatform(file);
    const nativeSupported = hasNativeControlHost() && ownPlatform;
    const nativeControls = (options.nativeControls ?? true) && nativeSupported;
    const sysAccent = ownPlatform ? accentColor() : null;
    const entry = resolveCached(
      file,
      options.accent,
      options.exactAccent ?? false,
      contrastHigh,
      touch,
      compact,
      sysAccent,
    );
    const { resolved } = entry;

    batch(() => {
      if (entry.nshKey !== lastNshKey) {
        lastNshKey = entry.nshKey;
        setTheme(entry.nsh);
      }
      if (contrastHighSignal() !== contrastHigh) contrastHighSignal.set(contrastHigh);
      if (touchSizingSignal() !== touch) touchSizingSignal.set(touch);
      if (compactSizingSignal() !== compact) compactSizingSignal.set(compact);
      if (nativeControlsSupportedSignal() !== nativeSupported) nativeControlsSupportedSignal.set(nativeSupported);
      if (nativeControlsSignal() !== nativeControls) nativeControlsSignal.set(nativeControls);
      if (entry.controlsKey !== lastControlsKey) {
        lastControlsKey = entry.controlsKey;
        controlsSignal.set(resolved.controls);
      }
      applyScrollbar(resolved.controls, contrastHigh);
      if (entry.motionKey !== lastMotionKey) {
        lastMotionKey = entry.motionKey;
        motionSignal.set(resolved.motion);
      }
      if (entry.layersKey !== lastLayersKey) {
        lastLayersKey = entry.layersKey;
        layersSignal.set(resolved.layers);
      }
      if (current() !== resolved) current.set(resolved);
    });
    return resolved;
  });
}

const SHORT_THEME_MAP: Record<string, ThemeFile> = {
  shellui: SHELL_UI,
  apple: APPLE,
  winui: WINUI,
  material: MATERIAL,
};

function findThemeByKey(key: string, extra?: readonly ThemeFile[]): ThemeFile {
  if (!key || key === "system") return defaultTheme(platform.os);
  const lower = key.toLowerCase();
  if (SHORT_THEME_MAP[lower]) return SHORT_THEME_MAP[lower];
  const matches = (t: ThemeFile) =>
    t.ui.id === key || (typeof t.ui.name === "string" && t.ui.name.toLowerCase() === lower);
  for (const t of extra ?? []) {
    if (matches(t)) return t;
  }
  for (const t of BUILT_INS) {
    if (matches(t)) return t;
  }
  return defaultTheme(platform.os);
}

/**
 * Updates global UI preferences in a single reactive `batch()`, synchronizing appearance (`setColorScheme`), active
 * theme & accent (`applyTheme`), contrast, density, locale, motion strength and haptics.
 */
export function applyPreferences(patch: PreferencesPatch = {}, options: ApplyPreferencesOptions = {}): Preferences {
  return untracked(() => {
    const prev = preferencesSignal();
    const next: Preferences = {
      appearance: patch.appearance ?? prev.appearance,
      theme: patch.theme ?? prev.theme,
      accent: patch.accent ?? prev.accent,
      locale: patch.locale ?? prev.locale,
      contrast: patch.contrast ?? prev.contrast,
      motion: patch.motion ?? prev.motion,
      density: patch.density ?? prev.density,
      haptics: patch.haptics ?? prev.haptics,
    };

    const themeFile = findThemeByKey(next.theme, options.themes);
    const contrastHigh = next.contrast === "high";
    const compact = next.density === "compact";
    const touch = next.density === "auto" || compact ? isTouchDevice() : next.density === "touch";
    const sysAccent = accentColor();
    const resolvedAccent: Accent | undefined =
      next.accent === "theme"
        ? undefined
        : next.accent === "system"
          ? sysAccent
            ? { light: sysAccent, dark: sysAccent }
            : undefined
          : next.accent;

    batch(() => {
      // First: it throws on a tag that is not BCP 47, before anything has changed. Only a change of the preference
      // reaches NSH, so an app that calls `setLocale` itself keeps its choice.
      if (next.locale !== prev.locale) setLocale(next.locale === "system" ? null : next.locale);
      if (next.appearance !== lastAppearance) {
        lastAppearance = next.appearance;
        setColorScheme(next.appearance);
      }
      if (motionPrefSignal() !== next.motion) motionPrefSignal.set(next.motion);
      if (hapticsPrefSignal() !== next.haptics) hapticsPrefSignal.set(next.haptics);
      if (densityPrefSignal() !== next.density) densityPrefSignal.set(next.density);
      preferencesSignal.set(next);
      applyTheme(themeFile, {
        accent: resolvedAccent,
        exactAccent: next.accent === "system",
        contrastHigh,
        touch,
        compact,
        nativeControls: options.nativeControls,
      });
    });
    return next;
  });
}

/** Resets all UI preferences back to `DEFAULT_PREFERENCES`. */
export function resetPreferences(options: ApplyPreferencesOptions = {}): Preferences {
  return applyPreferences(DEFAULT_PREFERENCES, options);
}
