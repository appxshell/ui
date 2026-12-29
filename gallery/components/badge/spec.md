# Badge

The spec summary for Badge, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0", "Atom roles, states and keys").

## Wraps

NSH primitive `View` and `Text`. Non-focusable static indicator for short statuses, counts and categories.

## Parts

| Part        | What it is                               |
| ----------- | ---------------------------------------- |
| `container` | Subtle pill or box without a border      |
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

- Neutral uses `secondary`; semantic tones use `*-subtle` backgrounds (`primary-subtle` for `accent`) with
  matching semantic text.
- Solid neutral fills with `muted-foreground`, so it is told apart from `accent` where the accent is the ink itself.
- Soft and solid have the same height.
- Uses `radius` continuous corners and `text-caption` at `font-weight-label`.

## Acceptance

1. Displays its label text.
2. Semantic tones draw distinct subtle fills.
3. Follows theme corner radii (12 under Shell UI, a capsule under Apple, 4 under WinUI).
