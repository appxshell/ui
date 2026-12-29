# Panel

The spec summary for Panel, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0"); the reasons are in decision
[0016](../../../docs/decisions/0016-cover-scope-and-panel.md) and
[0019](../../../docs/decisions/0019-materials-by-layer.md).

## Wraps

The internal `MaterialView`, which draws NSH `View` or `<Shader>`.

## Parts

| Part        | What it is                                              |
| ----------- | ------------------------------------------------------- |
| `container` | The panel: material or solid fill, edge line and radius |

## Props

| Prop                                                             | Type                                            | Default                                |
| ---------------------------------------------------------------- | ----------------------------------------------- | -------------------------------------- |
| `material`                                                       | `MaterialPreset`                                | the theme's for window chrome          |
| `edge`                                                           | `"top" \| "bottom" \| "left" \| "right"`        | none                                   |
| `overWindow`                                                     | `boolean`                                       | `false`                                |
| `intensity`                                                      | `MaterialIntensityValue`                        | the scope's or the app's               |
| `cover`                                                          | `number` (`0..1`)                               | the material's own veil                |
| `tint`                                                           | `string` (a CSS color or `var(--token)`)        | the material's own                     |
| `blur`                                                           | `number` (points, `0..60`)                      | the material's own                     |
| `radius`                                                         | `"none" \| "control" \| "container" \| "modal"` | `"container"`, `"none"` with an `edge` |
| `class` / `style` / `children` / `accessibilityLabel` / `testID` | —                                               | none                                   |

## Looks

- The one component whose caller names the material and adjusts it: `intensity`, `cover`, `tint` and `blur`. The backend
  comes from its `MaterialScope` or app.
- Solid, it takes its layer's background with a hairline. Translucent, the material draws its own rim.
- Docked to an `edge` it has no rim. A bar has one divider on its content side, solid or translucent. A sidebar stands
  out by its color and has that line under high contrast alone.
- With `overWindow` it draws nothing where the window has a backdrop, so that the backdrop shows.

## Acceptance

1. Draws the material its caller names, and draws solid under high contrast.
2. `cover` sets how much of the material's own color lies on what is behind.
3. An `intensity`, `cover`, `tint` or `blur` of its own leaves the system's material for a renderer that takes it.
4. A panel follows the intensity of its scope.
5. A panel inside a translucent panel draws solid and ignores its `cover`.
6. Is rounded with the card radius unless told otherwise.
7. Content made from a signal follows it.
8. Docked to an edge it is square, and a bar has a divider on its content side; a sidebar has it under high contrast alone.
9. Docked or free it takes the theme's material for window chrome, and at the left or right edge the one for sidebars.
10. An `intensity` of its own wins over that of its scope.
11. `tint` sets the color of what covers, and `cover` alone its opacity. What is no color changes nothing.
12. Right on the window it shows the window's backdrop, and its own material where there is none or one is named.
