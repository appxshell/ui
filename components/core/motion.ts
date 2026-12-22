// Motion for looks and animated controls: theme durations, bezier curves, native physics springs
// (`smooth`, `snappy`, `bouncy`), and looping keyframes (`spin`, `pulse`). Every helper honors
// `reduceMotion()`, turning motion into instant updates when the user asks for less motion.

import {
  type AnimatedValue,
  cleanup,
  createAnimatedValue,
  Easing,
  effect,
  reduceMotion,
  signal,
  token,
  untracked,
  type ViewStyle,
} from "nsh";
import { Haptics, isAvailable as hapticsAvailable } from "nsh/mobile";

import { currentMotion } from "./theme";

export type Duration = "instant" | "fast" | "base" | "slow" | "slower";
export type Curve = "enter" | "exit" | "standard" | "press";
export type SpringRole = "smooth" | "snappy" | "bouncy";

export type SpringSpec = { readonly stiffness: number; readonly damping: number };

const FALLBACK_SPRINGS: Record<SpringRole, SpringSpec> = {
  smooth: { stiffness: 300, damping: 30 },
  snappy: { stiffness: 500, damping: 32 },
  bouncy: { stiffness: 400, damping: 20 },
};

const DEFAULT_PROPERTIES = "background-color, border-color, color, opacity, transform";
const SURFACE_PROPERTIES = "background-color, border-color, color, opacity";

/** Reads the active theme's `[stiffness, damping]` pair for a named spring role. */
export function springSpec(role: SpringRole): SpringSpec {
  const pair = currentMotion()[role];
  if (Array.isArray(pair) && pair.length === 2) {
    return { stiffness: pair[0], damping: pair[1] };
  }
  return FALLBACK_SPRINGS[role];
}

/**
 * Timed CSS transition from the active theme's duration token and curve. Under Reduce Motion every transition is
 * disabled immediately.
 */
export function motion(duration: Duration, curve: Curve, properties: string = DEFAULT_PROPERTIES): ViewStyle {
  if (reduceMotion()) {
    return { transitionProperty: "none", transitionDuration: 0 };
  }
  const mot = currentMotion();
  return {
    transitionProperty: properties,
    // Typed against the app's theme, which need not list ui's tokens.
    transitionDuration: Number(token(`duration-${duration}` as Parameters<typeof token>[0])),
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
 * active theme's `ui.motion[role]`. Under Reduce Motion transitions are turned off.
 */
export function springMotion(role: SpringRole, properties: string = DEFAULT_PROPERTIES): ViewStyle {
  if (reduceMotion()) {
    return { transitionProperty: "none", transitionDuration: 0 };
  }
  const { stiffness, damping } = springSpec(role);
  return {
    transitionProperty: properties,
    transitionTimingFunction: `spring(${stiffness}, ${damping})` as ViewStyle["transitionTimingFunction"],
  };
}

/**
 * Drives an NSH `AnimatedValue` to `target` with the active theme's named spring. Lands immediately when Reduce Motion
 * is enabled.
 */
export function animateSpring(value: AnimatedValue, target: number, role: SpringRole = "snappy"): Promise<unknown> {
  if (reduceMotion()) {
    value.set(target);
    return Promise.resolve({ finished: true });
  }
  return value.spring(target, springSpec(role));
}

/**
 * Drives a looping `AnimatedValue` sweep between 0 and 1 (for indeterminate progress bars). Rests at the center (0.5)
 * under Reduce Motion.
 */
export function startSweep(value: AnimatedValue, duration = 1350): void {
  if (reduceMotion()) {
    value.set(0.5);
    return;
  }
  void value.keyframes([0, 1], {
    duration,
    easing: Easing.inOut(Easing.cubic),
    iterations: "infinite",
    direction: "alternate",
  });
}

/**
 * Drives WinUI 3's signature dual-segment staggered indeterminate progress chase (`ProgressBar`): a primary bar sweeps
 * left-to-right while a faster secondary bar chases halfway through each cycle.
 */
export function startDualSweep(primary: AnimatedValue, secondary: AnimatedValue, duration = 1600): void {
  if (reduceMotion()) {
    primary.set(0.35);
    secondary.set(-1);
    return;
  }
  void primary.keyframes([-0.42, 1.08], {
    duration,
    easing: Easing.inOut(Easing.cubic),
    iterations: "infinite",
  });
  void secondary.keyframes([-0.32, -0.32, 1.12], {
    duration,
    easing: Easing.out(Easing.cubic),
    iterations: "infinite",
  });
}

/**
 * Drives a lightweight 0 -> 1 stroke-draw progress signal whenever `visible()` transitions from false to true (used for
 * native pen-drawn checkmarks in Checkbox). Completes immediately under Reduce Motion.
 */
export function createStrokeDraw(visible: () => boolean): () => number {
  const progress = signal(visible() ? 1 : 0);
  let last = visible();
  let timer: ReturnType<typeof setInterval> | null = null;

  const stop = () => {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };

  effect(() => {
    const next = visible();
    if (next === last) return;
    last = next;
    stop();
    if (!next) {
      progress.set(0);
      return;
    }
    if (reduceMotion()) {
      progress.set(1);
      return;
    }
    const duration = token("duration-instant") || 120;
    const totalSteps = Math.max(4, Math.round(duration / 16));
    let step = 0;
    progress.set(0.12);
    timer = setInterval(() => {
      step++;
      const t = step / totalSteps;
      // Ease-out cubic for brisk initial stroke entry and crisp tail settle.
      const eased = 1 - (1 - t) * (1 - t) * (1 - t);
      progress.set(eased);
      if (step >= totalSteps) {
        stop();
        progress.set(1);
      }
    }, 16);
  });

  cleanup(stop);
  return () => progress();
}

/**
 * Native infinite loop animation (`spin` for Spinner, `pulse` for Skeleton / pending states). Caps pulse animations at
 * 30 Hz for mobile battery efficiency and stays still under Reduce Motion.
 */
export function loopMotion(name: "spin" | "pulse", durationMs?: number): ViewStyle {
  if (reduceMotion()) return {};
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
 * Triggers native mobile haptic feedback (iOS Taptic Engine / Android VibrationEffect). Safe no-op on desktops, web,
 * and terminals.
 */
export function haptic(kind: HapticKind = "selection"): void {
  if (!hapticsAvailable) return;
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
 * under Reduce Motion and triggers error haptics on mobile.
 */
export function createRejectShake(tick: () => number | undefined): () => ViewStyle | undefined {
  const offset = createAnimatedValue(0);
  const shaking = signal(false);
  let seen = untracked(tick);
  let generation = 0;

  function run(gen: number) {
    const steps: readonly [number, number][] = [
      [-8, 0.12],
      [8, 0.2],
      [-6, 0.2],
      [6, 0.2],
      [-3, 0.16],
      [0, 0.12],
    ];
    const total = 340;
    const play = (index: number) => {
      const pair = steps[index];
      if (!pair) {
        if (gen === generation) shaking.set(false);
        return;
      }
      const [to, weight] = pair;
      void offset.timing(to, { duration: total * weight, easing: Easing.out(Easing.cubic) }).then((res) => {
        if (!res.finished || gen !== generation) return;
        play(index + 1);
      });
    };
    play(0);
  }

  effect(() => {
    const next = tick();
    if (next === undefined || next === seen) {
      seen = next;
      return;
    }
    seen = next;
    haptic("error");
    if (reduceMotion()) return;
    const mine = ++generation;
    shaking.set(true);
    run(mine);
  });

  cleanup(() => {
    generation++;
    void offset.stop();
  });

  return () => (shaking() ? { transform: [{ translateX: offset }] } : undefined);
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
