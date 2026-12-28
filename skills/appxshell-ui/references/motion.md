<!-- Generated from docs/reference/motion.md by `bun run fix`. Do not edit by hand. -->

# Motion

Theme-calibrated transition styles, physics springs, looping keyframes, and mobile haptics (`xshell-ui`).

## Usage

Attach consistent, Reduce-Motion-aware transitions, spring physics, and tactile haptics to custom compositions built with `xshell-ui`.

Search terms: motion, pressMotion, surfaceMotion, springMotion, springSpec, animateSpring, loopMotion, haptic, animation, spring, reduce motion.

## When not to use

| Need                                                  | Use instead                                                       |
| ----------------------------------------------------- | ----------------------------------------------------------------- |
| Standard button, field, switch, or overlay animations | Built-in `xshell-ui` components already wire motion automatically |
| Hardcoded durations in `look.ts`                      | Use theme tokens (`--duration-*`) behind `motion-safe:`           |

## API

### Functions (`xshell-ui`)

| Name            | Type                                                                           | Default                           | Description                                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------ | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `motion`        | `(duration?: Duration, curve?: Curve, property?: string) => ViewStyle`         | `"fast"`, `"standard"`, `"all"`   | Returns a timed transition style from active theme tokens; degrades to `{ transitionProperty: "none", transitionDuration: 0 }` under Reduce Motion. |
| `pressMotion`   | `() => ViewStyle`                                                              | —                                 | Timed color/border/opacity/transform transition for tactile pressable controls (`duration-fast`, `press` curve).                                    |
| `surfaceMotion` | `() => ViewStyle`                                                              | —                                 | Timed color/border/opacity transition without transform scaling (fields, rows, tabs, links).                                                        |
| `springMotion`  | `(role?: SpringRole, property?: string) => ViewStyle`                          | `"snappy"`, `"transform"`         | Native physics spring transition (`smooth`, `snappy`, or `bouncy`) respecting Reduce Motion.                                                        |
| `springSpec`    | `(role?: SpringRole) => { stiffness: number; damping: number }`                | `"snappy"`                        | Reads the active theme's numeric spring parameters.                                                                                                 |
| `animateSpring` | `(value: AnimatedValue, to: number, role?: SpringRole) => Promise<void>`       | `"snappy"`                        | Imperatively animates an NSH `AnimatedValue` with the theme's spring physics, or snaps immediately under Reduce Motion.                             |
| `loopMotion`    | `(kind: "spin" \| "pulse", durationMs?: number) => ViewStyle`                  | `750` (`spin`) / `1600` (`pulse`) | Continuous animation style disabled automatically under Reduce Motion.                                                                              |
| `haptic`        | `(kind: "selection" \| "impact" \| "success" \| "warning" \| "error") => void` | —                                 | Fires native mobile haptics when supported; silent no-op on desktop/web/terminal.                                                                   |

## Examples

```tsx
import { View } from "nsh";
import { haptic, springMotion, surfaceMotion } from "xshell-ui";

export function AnimatedCard(props: { active: boolean }) {
  return (
    <View
      class="bg-card rounded-(--radius-container) p-4"
      style={{
        ...surfaceMotion(),
        ...springMotion("snappy", "transform"),
        transform: [{ scale: props.active ? 1.02 : 1 }],
      }}
      onPress={() => haptic("selection")}
    />
  );
}
```
