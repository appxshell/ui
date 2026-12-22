# Spinner

The spec summary for Spinner, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0", "Atom roles, states and keys").

## Wraps

NSH primitive `View` with `role="status"` and `accessibilityLiveRegion="polite"`.

## Parts

| Part        | What it is                    |
| ----------- | ----------------------------- |
| `indicator` | Circular spinning status ring |

## Props

| Prop                 | Type                               | Default                               |
| -------------------- | ---------------------------------- | ------------------------------------- |
| `size`               | `number`                           | `icon-md` (`16` pointer / `20` touch) |
| `tone`               | `"neutral" \| "muted" \| "accent"` | `"accent"`                            |
| `accessibilityLabel` | `string`                           | `"Loading"`                           |
| `testID`             | `string`                           | none                                  |

## Looks

- Defaults to the active theme's standard `icon-md` token (`16` pointer / `20` touch), accepting numeric `size` for custom vector sizing.
- Adapts to `controls.spinnerKind`: `ring`, `spokes` (12-spoke daisy), or `arc` (open rounded-cap arc).
- Rotation is driven by `loopMotion("spin", spinnerDuration())`, honoring `reduceMotion()` so Reduce Motion renders a static indicator.

## Acceptance

1. Reported as a status region named by `accessibilityLabel`.
2. Sizes match `icon-sm`, `icon-md` and `icon-lg` on pointer and touch.
