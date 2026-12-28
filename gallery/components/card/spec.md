# Card

The spec summary for Card, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0"); the reasons are in decision
[0011](../../../docs/decisions/0011-card-and-bar-replace-surface.md).

## Wraps

NSH primitive `View`.

## Parts

| Part        | What it is                                       |
| ----------- | ------------------------------------------------ |
| `container` | The opaque box: background, edge line and radius |

## Props

| Prop                                                             | Type                                            | Default       |
| ---------------------------------------------------------------- | ----------------------------------------------- | ------------- |
| `variant`                                                        | `"default" \| "inset"`                          | `"default"`   |
| `radius`                                                         | `"none" \| "control" \| "container" \| "modal"` | `"container"` |
| `bordered`                                                       | `boolean`                                       | `true`        |
| Drag and drop props                                              | `ViewProps`                                     | none          |
| `class` / `style` / `children` / `accessibilityLabel` / `testID` | —                                               | none          |

## Looks

- `default` takes the content layer's background, edge line and shadow value; `inset` takes `muted` and `border`.
- There is no `material` or `look` prop: reading content is opaque in every theme. A pane of glass on a picture is a `Panel`.

## Acceptance

1. Stays opaque and distinct from the base background in dark appearance.
2. Draws an edge line and the theme's card radius (10 under Shell UI, 12 under Apple).
3. `variant="inset"` draws a recessed well distinct from the default card.
4. `bordered={false}` and `radius="none"` remove the edge line and the rounding.
5. `class` padding applies container spacing.
