# Panel

The spec summary for Panel, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0"); the reasons are in decision
[0016](../../../docs/decisions/0016-cover-scope-and-panel.md).

## Wraps

The internal `MaterialView`, which draws NSH `View` or `<Shader>`.

## Parts

| Part        | What it is                                              |
| ----------- | ------------------------------------------------------- |
| `container` | The panel: material or solid fill, edge line and radius |

## Props

| Prop                                                             | Type                                            | Default                    |
| ---------------------------------------------------------------- | ----------------------------------------------- | -------------------------- |
| `material`                                                       | `MaterialPreset`                                | the theme's float material |
| `cover`                                                          | `number` (`0..1`)                               | the material's own veil    |
| `blur`                                                           | `number` (points, `0..60`)                      | the material's own         |
| `radius`                                                         | `"none" \| "control" \| "container" \| "modal"` | `"container"`              |
| `class` / `style` / `children` / `accessibilityLabel` / `testID` | —                                               | none                       |

## Looks

- The one component whose caller names the material. Intensity and backend come from its `MaterialScope` or app.
- Solid, it takes the float layer's background with a hairline. Translucent, the material draws its own rim.

## Acceptance

1. Draws the material its caller names, and draws solid under high contrast.
2. `cover` sets how much of the material's own color lies on what is behind.
3. A `blur` of its own leaves native glass for a renderer that has one.
4. A panel follows the intensity of its scope.
5. A panel inside a translucent panel draws solid and ignores its `cover`.
6. Is rounded with the card radius unless told otherwise.
7. Content made from a signal follows it.
