// Motion for looks: a duration token and a curve from the theme's `ui.motion`, as styles. Looks put
// transitions only behind `motion-safe:`, so Reduce Motion turns them into instant changes.

import { token, type ViewStyle } from "nsh";

import { currentTheme } from "./theme";

export type Duration = "instant" | "fast" | "base" | "slow" | "slower";
export type Curve = "enter" | "exit" | "standard" | "press";

/** The transition timing of one kind of change, from the current theme. */
export function motion(duration: Duration, curve: Curve): ViewStyle {
  const theme = currentTheme();
  return {
    // Typed against the app's theme, which need not list ui's tokens.
    transitionDuration: Number(token(`duration-${duration}` as Parameters<typeof token>[0])),
    transitionTimingFunction: (theme?.motion[curve] ?? "ease-out") as ViewStyle["transitionTimingFunction"],
  };
}
