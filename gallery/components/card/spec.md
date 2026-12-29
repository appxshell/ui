# Card

The spec summary for Card, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0"); the reasons are in decision
[0011](../../../docs/decisions/0011-card-and-bar-replace-surface.md) and
[0019](../../../docs/decisions/0019-materials-by-layer.md).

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
| Drag and drop props                                              | `ViewProps`                                     | none          |
| `class` / `style` / `children` / `accessibilityLabel` / `testID` | —                                               | none          |

## Looks

- It takes the content layer's background, edge line and shadow, and lies flat without the shadow inside another material.
- There is no `variant`, `material` or `look` prop: the theme picks the content layer's material, `mica` under Shell UI and none elsewhere.
  ui draws it in CSS on the card's own view, at the density of its recipe whatever the user's intensity, and solid where
  the host cannot blur or the card lies inside another material. The controls on a card keep their glass. A pane of glass
  on a picture is a `Panel`.

## Acceptance

1. Stays distinct from the base background in dark appearance.
2. Draws an edge line and the theme's card radius (10 under Shell UI, 12 under Apple).
3. `bordered={false}` and `radius="none"` remove the edge line and the rounding.
4. `class` padding applies container spacing.
5. Is nearly opaque `mica` under Shell UI, solid under high contrast and under Apple.
6. A card inside a material is solid.
7. Under Shell UI a card casts a soft shadow, but not inside a material.
