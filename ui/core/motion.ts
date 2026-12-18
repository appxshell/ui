// Motion for looks: a duration token and a curve from the theme's `ui.motion`, as styles. Looks put
// transitions only behind `motion-safe:`, so Reduce Motion turns them into instant changes.

import { token } from "nsh";

import { currentTheme } from "./theme";

export type Duration = "instant" | "fast" | "base" | "slow" | "slower";
export type Curve = "enter" | "exit" | "standard" | "press";

/** The transition timing of one kind of change, from the current theme. */
export function motion(duration: Duration, curve: Curve) {
  const theme = currentTheme();
  return {
    transitionDuration: token(`duration-${duration}`) as unknown as number,
    transitionTimingFunction: theme?.motion[curve] ?? "ease-out",
  };
}
