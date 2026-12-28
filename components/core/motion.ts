// Motion for looks and animated controls: theme durations, bezier curves, native physics springs
// (`smooth`, `snappy`, `bouncy`), and looping keyframes (`spin`, `pulse`). Every helper honors
// `reduceMotion()`, turning motion into instant updates when the user asks for less motion.

import {
  type AnimatedValue,
  cleanup,
  createAnimatedValue,
  Easing,
  effect,
  type MouseEvent as NshMouseEvent,
  type PressEvent,
  signal,
  token,
  untracked,
  type ViewStyle,
} from "nsh";
import { Haptics, isAvailable as hapticsAvailable } from "nsh/mobile";

import { currentMotion, effectiveMotionMode, isHapticsEnabled } from "./theme";

export type Duration = "instant" | "fast" | "base" | "slow" | "slower";
export type Curve = "enter" | "exit" | "standard" | "press";
export type SpringRole = "smooth" | "snappy" | "bouncy";

export type SpringSpec = { readonly stiffness: number; readonly damping: number };

const DEFAULT_PROPERTIES = "background-color, border-color, color, opacity, transform";
const SURFACE_PROPERTIES = "background-color, border-color, color, opacity";

/** Reads the active theme's `[stiffness, damping]` pair for a named spring role. */
export function springSpec(role: SpringRole): SpringSpec {
  const [stiffness, damping] = currentMotion()[role];
  return { stiffness, damping };
}

const stripTransform = (properties: string) =>
  properties
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p && p !== "transform")
    .join(", ") || "opacity";

/** Milliseconds of a duration token. Typed against the app's theme, which need not list ui's tokens. */
const durationOf = (duration: Duration) => Number(token(`duration-${duration}` as Parameters<typeof token>[0]));

/**
 * What a transition is when the user asks for less motion: none at all under `"none"`, a short fade without movement
 * under `"reduced"`. Nothing under `"full"`, where the caller's own transition runs.
 */
export function calmTransition(properties: string): ViewStyle | undefined {
  const mode = effectiveMotionMode();
  if (mode === "none") return { transitionProperty: "none", transitionDuration: 0 };
  if (mode === "full") return undefined;
  return {
    transitionProperty: stripTransform(properties),
    transitionDuration: durationOf("instant"),
    transitionTimingFunction: "ease-out",
  };
}

/**
 * Timed CSS transition from the active theme's duration token and curve. Honors `preferences.motion` and OS Reduce
 * Motion (`"none"` disables transitions, `"reduced"` drops transform bounce and eases out over `duration-instant`).
 */
export function motion(duration: Duration, curve: Curve, properties: string = DEFAULT_PROPERTIES): ViewStyle {
  const calm = calmTransition(properties);
  if (calm) return calm;
  const mot = currentMotion();
  return {
    transitionProperty: properties,
    transitionDuration: durationOf(duration),
    transitionTimingFunction: (mot[curve] ?? "ease-out") as ViewStyle["transitionTimingFunction"],
  };
}

/**
 * Standard timed color/surface transition for hover, focus, and selected state changes (never overshoots color; honors
 * theme `duration-fast` and `motion.standard`).
 */
export function surfaceMotion(properties: string = SURFACE_PROPERTIES): ViewStyle {
  return motion("fast", "standard", properties);
}

/**
 * Tactile press transition for interactive controls with `--press-scale` feedback (honors theme `duration-fast` and
 * `motion.press` curve without color overshoot).
 */
export function pressMotion(properties: string = DEFAULT_PROPERTIES): ViewStyle {
  return motion("fast", "press", properties);
}

/**
 * Physics-timed CSS spring transition using NSH's native `spring(stiffness, damping)` timing function, driven by the
 * active theme's `ui.motion[role]`. Degrades to a calm `duration-instant` fade under `"reduced"` and 0ms under
 * `"none"`.
 */
export function springMotion(role: SpringRole, properties: string = DEFAULT_PROPERTIES): ViewStyle {
  const calm = calmTransition(properties);
  if (calm) return calm;
  const { stiffness, damping } = springSpec(role);
  return {
    transitionProperty: properties,
    transitionTimingFunction: `spring(${stiffness}, ${damping})` as ViewStyle["transitionTimingFunction"],
  };
}

/**
 * Drives an NSH `AnimatedValue` to `target` with the active theme's named spring. Uses a damped `duration-instant`
 * timing under `"reduced"` and lands immediately under `"none"`.
 */
export function animateSpring(value: AnimatedValue, target: number, role: SpringRole = "snappy"): Promise<unknown> {
  const mode = effectiveMotionMode();
  if (mode === "none") {
    value.set(target);
    return Promise.resolve({ finished: true });
  }
  if (mode === "reduced") {
    return value.timing(target, { duration: durationOf("instant"), easing: Easing.out(Easing.cubic) });
  }
  return value.spring(target, springSpec(role));
}

/**
 * Drives a looping `AnimatedValue` sweep between 0 and 1 (for indeterminate progress bars). Rests at the center (0.5)
 * under reduced/none motion.
 */
export function startSweep(value: AnimatedValue, duration = 1350): void {
  if (effectiveMotionMode() !== "full") {
    value.set(0.5);
    return;
  }
  void value.keyframes([0, 1], {
    duration,
    easing: Easing.inOut(Easing.cubic),
    iterations: "infinite",
    direction: "alternate",
    frameRate: 60,
  });
}

/**
 * Drives WinUI 3's signature dual-segment staggered indeterminate progress chase (`ProgressBar`): a primary bar sweeps
 * left-to-right while a faster secondary bar chases halfway through each cycle.
 */
export function startDualSweep(primary: AnimatedValue, secondary: AnimatedValue, duration = 1600): void {
  if (effectiveMotionMode() !== "full") {
    primary.set(0.35);
    secondary.set(-1);
    return;
  }
  void primary.keyframes([-0.42, 1.08], {
    duration,
    easing: Easing.inOut(Easing.cubic),
    iterations: "infinite",
    frameRate: 60,
  });
  void secondary.keyframes([-0.32, -0.32, 1.12], {
    duration,
    easing: Easing.out(Easing.cubic),
    iterations: "infinite",
    frameRate: 60,
  });
}

/**
 * Drives a native UI-thread 0 -> 1 `AnimatedValue` whenever `visible()` transitions from false to true (used for
 * zero-JS-callback pen-drawn checkmarks on `<Canvas>`). Completes immediately when motion is off.
 */
export function createStrokeDraw(visible: () => boolean): AnimatedValue {
  const initial = untracked(visible);
  const progress = createAnimatedValue(initial ? 1 : 0);
  let last = initial;

  effect(() => {
    const next = visible();
    if (next === last) return;
    last = next;
    if (!next) {
      progress.set(0);
      return;
    }
    if (effectiveMotionMode() === "none") {
      progress.set(1);
      return;
    }
    const duration = durationOf("instant");
    progress.set(0);
    void progress.timing(1, { duration, easing: Easing.out(Easing.cubic) });
  });

  cleanup(() => void progress.stop());
  return progress;
}

/**
 * Native infinite loop animation (`spin` for Spinner, `pulse` for Skeleton / pending states). Caps pulse animations at
 * 30 Hz for mobile battery efficiency and stays still when motion is reduced/off.
 */
export function loopMotion(name: "spin" | "pulse", durationMs?: number): ViewStyle {
  if (effectiveMotionMode() !== "full") return {};
  return {
    animationName: name,
    animationDuration: durationMs ?? (name === "spin" ? 750 : 1400),
    animationTimingFunction: name === "spin" ? "linear" : "ease-in-out",
    animationIterationCount: "infinite",
    animationFrameRate: name === "spin" ? 60 : 30,
  };
}

export type HapticKind = "selection" | "impact" | "success" | "warning" | "error";

/**
 * Triggers native mobile haptic feedback (iOS Taptic Engine / Android VibrationEffect) when `preferences.haptics` is
 * enabled. Safe no-op on desktops, web, and terminals.
 */
export function haptic(kind: HapticKind = "selection"): void {
  if (!hapticsAvailable || !isHapticsEnabled()) return;
  if (kind === "selection") {
    Haptics.selection();
  } else if (kind === "impact") {
    Haptics.impact("light");
  } else {
    Haptics.notification(kind);
  }
}

/**
 * Horizontal damped reject shake played each time `tick()` increments to a new value (e.g. failed submit). Stays still
 * under reduced/none motion and triggers error haptics on mobile.
 */
export function createRejectShake(tick: () => number | undefined): () => ViewStyle | undefined {
  const offset = createAnimatedValue(0);
  let seen = untracked(tick);

  effect(() => {
    const next = tick();
    if (next === undefined || next === seen) {
      seen = next;
      return;
    }
    seen = next;
    haptic("error");
    if (effectiveMotionMode() !== "full") return;
    void offset.keyframes(
      [
        { offset: 0, value: 0 },
        { offset: 0.12, value: -8 },
        { offset: 0.32, value: 8 },
        { offset: 0.52, value: -6 },
        { offset: 0.72, value: 6 },
        { offset: 0.88, value: -3 },
        { offset: 1, value: 0 },
      ],
      { duration: 340, easing: Easing.out(Easing.cubic) },
    );
  });

  cleanup(() => void offset.stop());

  return () => (effectiveMotionMode() !== "full" ? undefined : { transform: [{ translateX: offset }] });
}

/**
 * Wraps an action callback so a returned Promise automatically puts the button into a `pending` state until it settles
 * (ignoring duplicate presses in flight).
 */
export function createPendingPress(getHandler: () => (() => unknown) | undefined, isBusy: () => boolean) {
  const running = signal(false);
  let disposed = false;
  cleanup(() => {
    disposed = true;
  });
  const active = () => isBusy() || running();
  const pressProps = () => ({
    onPress: () => {
      if (active()) return;
      const fn = getHandler();
      if (!fn) return;
      const result = fn();
      if (result && typeof (result as PromiseLike<unknown>).then === "function") {
        running.set(true);
        void Promise.resolve(result).finally(() => {
          if (!disposed) running.set(false);
        });
      }
    },
  });
  return { active, pressProps };
}

/** Binds an internal callback (e.g. closing an overlay) as a press prop bag for nsh/base buttons. */
export function bindPress(fn: (() => void) | undefined): { onPress: () => void } {
  return {
    onPress: () => {
      fn?.();
    },
  };
}

/** How far glass swells under a press, as the system's own interactive glass does. A solid control sinks instead. */
const GLASS_SWELL = 1.03;

/** The pressed size of glass, for every backend that ui draws itself. Nothing when the user asks for less motion. */
export function glassSwell(): ViewStyle {
  return effectiveMotionMode() === "full" ? { transform: [{ scale: GLASS_SWELL }] } : {};
}

/**
 * Drives interactive liquid press response on WGSL surfaces using native `AnimatedValue`s: hue-preserving internal
 * press glow (`L' = L^(1/(1+glow))`) from the pointer coordinate plus subtle spring swell (`1.03×`), matching native
 * `glassEffect: "... interactive"`. Static (`enabled() === false`) surfaces stay motionless with zero overhead.
 */
export function createPressGlow(enabled: () => boolean) {
  const amount = createAnimatedValue(0);
  const scale = createAnimatedValue(1);
  const x = createAnimatedValue(-1);
  const y = createAnimatedValue(-1);
  let holding = false;

  const down = (e: PressEvent) => {
    const mode = effectiveMotionMode();
    if (!enabled() || mode === "none") return;
    holding = true;
    x.set(e.position.x);
    y.set(e.position.y);
    void amount.timing(1.35, { duration: durationOf("fast"), easing: Easing.out(Easing.cubic) });
    if (mode === "full") {
      void animateSpring(scale, GLASS_SWELL, "snappy");
    }
  };

  const release = () => {
    if (!holding) return;
    holding = false;
    const mode = effectiveMotionMode();
    if (mode === "none") {
      amount.set(0);
      scale.set(1);
      return;
    }
    void amount.timing(0, { duration: durationOf("slow"), easing: Easing.out(Easing.cubic) });
    if (mode === "full") {
      void animateSpring(scale, 1, "snappy");
    }
  };

  const move = (e: NshMouseEvent) => {
    if (!holding || !enabled() || effectiveMotionMode() === "none") return;
    if (e.pressedButton === null) {
      release();
      return;
    }
    x.set(e.position.x);
    y.set(e.position.y);
  };

  effect(() => {
    if (!enabled()) {
      holding = false;
      amount.set(0);
      scale.set(1);
    }
  });

  cleanup(() => {
    holding = false;
    void amount.stop();
    void scale.stop();
  });

  const pressProps = () =>
    enabled()
      ? {
          onPressDown: down,
          onMouseMove: move,
          onPressUp: release,
          onMouseLeave: release,
        }
      : {};

  const swellStyle = (): ViewStyle | undefined =>
    enabled() && effectiveMotionMode() === "full" ? { transform: [{ scale }] } : undefined;

  return { amount, x, y, pressProps, swellStyle };
}
