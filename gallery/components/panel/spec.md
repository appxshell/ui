# Panel

The spec summary for Panel, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0"); the reasons are in decision
[0028](../../../docs/decisions/0028-one-look-for-what-floats.md).

## Wraps

NSH `View`, with two views behind the content: one blurs what lies behind, the other has the color, line and shadow.

## Parts

| Part        | What it is                                    |
| ----------- | --------------------------------------------- |
| `container` | The box: content, radius and a bar's divider  |
| `face`      | The color, edge line and shadow behind it all |

## Props

| Prop                                                             | Type                                            | Default                                |
| ---------------------------------------------------------------- | ----------------------------------------------- | -------------------------------------- |
| `edge`                                                           | `"top" \| "bottom" \| "left" \| "right"`        | none                                   |
| `radius`                                                         | `"none" \| "control" \| "container" \| "modal"` | `"container"`, `"none"` with an `edge` |
| `glass`                                                          | `boolean \| "clear"`                            | `false`                                |
| `class` / `style` / `children` / `accessibilityLabel` / `testID` | —                                               | none                                   |

## Looks

- Docked, the theme's `chrome` layer: translucent over a blur under Shell UI and Apple, solid under WinUI and Material.
- Free, the theme's `float` layer, as a popup: almost opaque over the same blur, with its edge and shadow. Docked, a bar has one divider on its content side; a sidebar
  stands out by its color and has that line under high contrast alone.
- With `glass` it is the host's own glass where there is one.

## Acceptance

1. Docked, lets the page through as the theme's window chrome does; free, only a hint of it, as a popup does.
2. Is solid under high contrast, also when glass was asked for.
3. Is rounded with the container radius unless told otherwise.
4. Content made from a signal follows it.
5. Docked to an edge it is square, and a bar has a divider on its content side; a sidebar has it under high contrast alone.
6. As glass it draws one surface, and a docked one keeps its divider.
