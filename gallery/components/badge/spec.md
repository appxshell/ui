# Badge

The spec summary for Badge, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0", "Atom roles, states and keys").

## Wraps

NSH primitive `View` and `Text`. Non-focusable static indicator for short statuses, counts and categories.

## Parts

| Part        | What it is                               |
| ----------- | ---------------------------------------- |
| `container` | Subtle pill/box with hairline border     |
| `label`     | Caption-step text with label font weight |

## Props

| Prop                 | Type                                                                         | Default         |
| -------------------- | ---------------------------------------------------------------------------- | --------------- |
| `label`              | `string`                                                                     | required        |
| `variant`            | `"soft" \| "solid"`                                                          | `"soft"`        |
| `tone`               | `"neutral" \| "accent" \| "info" \| "success" \| "warning" \| "destructive"` | `"neutral"`     |
| `cover`              | `number` (`0..1`)                                                            | the theme's own |
| `tabular`            | `boolean`                                                                    | `true`          |
| `accessibilityLabel` | `string`                                                                     | none            |
| `testID`             | `string`                                                                     | none            |

## Looks

- Neutral uses `secondary` with `border`; semantic tones use `*-subtle` backgrounds (`selection` for `accent`) with
  matching semantic text.
- Uses `radius-control` continuous corners and `text-caption` at `font-weight-label`.

## Acceptance

1. Displays its label text.
2. Semantic tones draw distinct subtle fills.
3. Follows theme corner radii (6 under Shell UI, 8 under Apple).
