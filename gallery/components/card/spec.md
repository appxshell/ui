# Card

The spec summary for Card, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0"); the reasons are in decision
[0011](../../../docs/decisions/0011-card-and-bar-replace-surface.md) and
[0020](../../../docs/decisions/0020-layers-and-glass.md).

## Wraps

NSH primitive `View`.

## Parts

| Part        | What it is                                |
| ----------- | ----------------------------------------- |
| `container` | The box: background, edge line and radius |

## Props

| Prop                                                             | Type                                            | Default       |
| ---------------------------------------------------------------- | ----------------------------------------------- | ------------- |
| `radius`                                                         | `"none" \| "control" \| "container" \| "modal"` | `"container"` |
| `bordered`                                                       | `boolean`                                       | `true`        |
| `glass`                                                          | `boolean \| "clear"`                            | `false`       |
| Drag and drop props                                              | `ViewProps`                                     | none          |
| `class` / `style` / `children` / `accessibilityLabel` / `testID` | —                                               | none          |

## Looks

- It takes the content layer's background, edge line and shadow. Where the theme writes the line `transparent`, as Shell UI does,
  the light in the shadow is its edge.
- While something is dragged over it, it has an outline in the main color.
- It is solid, so that it is paper to read on. `glass` only suits a card that lies over a picture.

## Acceptance

1. Stays distinct from the base background in dark appearance.
2. Has the theme's edge and card radius: light and 16 under Shell UI, a line and 12 under Apple, a line under high contrast.
3. `bordered={false}` and `radius="none"` remove the edge line and the rounding.
4. `class` padding applies container spacing.
5. Is solid under every theme and contrast.
6. Casts a soft shadow under Shell UI, none under Apple.
