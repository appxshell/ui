# 0011 Card and Bar replace the public Surface

2026-12-24. Accepted. Amended by [0020](0020-layers-and-glass.md).
Amends [0010](0010-unified-material-registry.md). Amended by [0016](0016-cover-scope-and-panel.md):
`Panel` names a material, and controls take `cover` instead of `material`. Amended by [0019](0019-materials-by-layer.md):
`Panel` with an `edge` replaces `Bar`, a theme may make the page translucent, it names the material of `Card`, and
`Card` has no `inset` variant.

## Context

`<Surface>` was one public component with a `layer` prop for all five stacking planes, plus `material`, `elevation`,
`popup` and `interactive`. Three problems followed:

1. It read as a card, and `layer` as card levels, although a layer is where a thing sits and not a nesting depth.
2. Its `material` prop let an app step around the theme, which is what picks each layer's material.
3. Most of what it offered had no use in an app: `modal` and `float` are drawn by the overlays, and `base` is one
   background class.

The gallery's material lab was the one real user of those props, and a lab is no reason for a public component.

## Decision

1. **`Card`** is the content layer: opaque, `default` or `inset`, with no `material` prop.
2. **`Bar`** is the chrome layer: docked to a window edge or floating, in the theme's material, with no `material` prop.
   `ProgressiveBlur` moves next to it.
3. **`base`** has no component. The root view takes `bg-layer-base-bg`.
4. **`modal` and `float`** belong to the built-in overlays only.
5. **`Button` and `IconButton` keep `material`.** There it is the control's own option and not its layer.
6. **`MaterialView`** (`components/core/material-view.tsx`) is the internal renderer: it draws a resolved material and
   knows no layer, edge or shape. The package entry does not export it. The gate lets two gallery files import
   `components/core`: the material lab, which compares every material on every backend, and the `MaterialView` fixture.
   The showcase's `MaterialPanel` may too, for the blocks of one material that whole pages need.
7. **Import rejects a material on `base` or `content`**, since nothing would draw it.
8. **`contrast` is `"normal" | "high"`.** NSH reports neither Increase Contrast nor Reduce Transparency, so `"system"`
   promised something it could not do.

## Why

Apps choose by purpose, content or window chrome, and the theme and the user's preferences decide the material. The
names say what a thing is, and the props that could break a theme are gone from the public interface.

## Turned down

- Keeping `Surface` with fewer layers: the name still reads as a card, and the prop still asks apps for a layer.
- A `material` prop on `Bar` for the lab: it would reopen the way around the theme for every app.
- A deprecated `Surface` alias: nothing is released yet, and no other repository uses it.
