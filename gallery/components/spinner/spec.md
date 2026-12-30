# Spinner

The spec summary for Spinner, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0", "Atom roles, states and keys").

## Wraps

NSH primitive `View` with `role="status"` and `accessibilityLiveRegion="polite"`.

## Parts

| Part        | What it is                           |
| ----------- | ------------------------------------ |
| `container` | The box that turns, holding a Canvas |

## Props

| Prop                 | Type                               | Default                               |
| -------------------- | ---------------------------------- | ------------------------------------- |
| `size`               | `number`                           | `icon-md` (`16` pointer / `20` touch) |
| `tone`               | `"neutral" \| "muted" \| "accent"` | `"accent"`                            |
| `accessibilityLabel` | `string`                           | `"Loading"`                           |
| `testID`             | `string`                           | none                                  |

## Looks

- Defaults to the active theme's standard `icon-md` token (`16` pointer / `20` touch), accepting numeric `size` for custom vector sizing.
- Adapts to `controls.spinnerKind`: `ring` (a plain arc in a round track, as a slider's fill in its track), `spokes` (12), or `arc` (no track).
- The arc has the color of `tone`; the track is a veil of the text color around it, without color of its own.
- Rotation is driven by `loopMotion("spin", spinnerDuration())`, honoring `reduceMotion()` so Reduce Motion renders a static indicator.

## Acceptance

1. Reported as a status region named by `accessibilityLabel`.
2. Sizes match `icon-sm`, `icon-md` and `icon-lg` on pointer and touch.
