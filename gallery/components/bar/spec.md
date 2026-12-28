# Bar

The spec summary for Bar, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0"); the reasons are in decisions
[0011](../../../docs/decisions/0011-card-and-bar-replace-surface.md) and
[0016](../../../docs/decisions/0016-cover-scope-and-panel.md).

## Wraps

The internal `MaterialView`, which draws NSH `View` or `<Shader>`. `ProgressiveBlur` wraps NSH `View`.

## Parts

| Part                 | What it is                                            |
| -------------------- | ----------------------------------------------------- |
| `container`          | The bar: material or solid fill, edge line and radius |
| `progressive`        | `ProgressiveBlur`'s box, holding the blur bands       |
| `progressiveContent` | `ProgressiveBlur`'s foreground content                |

## Props

| Prop                                                             | Type                                                   | Default                 |
| ---------------------------------------------------------------- | ------------------------------------------------------ | ----------------------- |
| `placement`                                                      | `"top" \| "bottom" \| "left" \| "right" \| "floating"` | `"top"`                 |
| `bordered`                                                       | `boolean`                                              | `true`                  |
| `cover`                                                          | `number` (`0..1`)                                      | the material's own veil |
| `blur`                                                           | `number` (points, `0..60`)                             | the material's own      |
| `class` / `style` / `children` / `accessibilityLabel` / `testID` | —                                                      | none                    |

`ProgressiveBlur`'s props are in the [reference](../../../docs/reference/bar.md).

## Looks

- The theme names the material: there is no `material` prop. `cover` and `blur` adjust it.
- Solid, it takes the chrome layer's background with a hairline on the content side, or all round when floating.
  Translucent, the material draws its own rim.

## Acceptance

1. Takes the theme's chrome material, and draws solid under high contrast.
2. A solid docked bar draws its divider on the content side only.
3. A floating bar is rounded with the card radius; a docked bar is square.
4. A bar inside a translucent bar draws solid.
5. `ProgressiveBlur` renders its edge-fading bands and foreground content.
6. Content made from a signal follows it, translucent or solid.
7. Takes a cover of its own, and ignores the cover under high contrast.
