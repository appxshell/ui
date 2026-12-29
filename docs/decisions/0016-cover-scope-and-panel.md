# 0016 cover and MaterialScope replace the material prop, and Panel names a material

2026-12-28. Superseded by [0020](0020-layers-and-glass.md).
Amends [0015](0015-filled-glass-controls.md) and [0011](0011-card-and-bar-replace-surface.md).
Amended by [0019](0019-materials-by-layer.md): a `Panel` with an `edge` is window chrome and replaces `Bar`,
a `Panel` also takes `intensity` and `tint`, and with any amount of its own, `cover` included, ui draws it itself.

## Context

Ten controls took a `material` prop: a boolean, one of eight names, or an options bag with tint, backend, intensity and a
dozen optical values. Most of it was never used, and it could undo what the theme had settled: a theme without glass could
hold a `pearl` button. What pages did need had no answer: a clearer control on a photo, a denser bar on a busy one, one
region with thicker glass, and a block of glass on a picture that is not window chrome. The showcase drew that block with an
internal import.

## Decision

1. **Controls take `cover`, and no `material`.** `cover`, 0 to 1, is how much of what lies behind is covered. Without it a
   control is drawn as its theme says. There is no alias for `material`.
2. **`<MaterialScope>` sets `intensity` and `backend` for a region.** The component wins over the scope and the scope
   over the app, except that high contrast is always opaque, and Dialog, Sheet, Toast and Tooltip follow the app alone,
   because they belong to no region. A popup follows the region it opens from.
3. **`Panel` is a new atom,** a pane of material on a picture or video. It is the one component that names a material. The cap goes from 24 to 25 atoms.
4. **`Bar` takes `cover` and `blur`,** and still no material: that stays with the theme. `Card` stays opaque.
5. **`blur`, in points, is for `Bar` and `Panel` only.** The system's materials have no such setting, so a surface with a blur of
   its own is drawn by ui, in WGSL or CSS.
6. **Optical values stay in the material's definition,** and `backend` in the preferences and the scope.
7. **The derived material `frosted` is now `frost`,** a noun like its neighbors. There is no alias.

## Consequences

- One rule covers every control in every theme, and a control can no longer leave its theme for a material that
  does not belong to it.
- `cover` replaces the veil of a material, not the frost of the system's own. On native a low cover gets no clearer than the
  system material is.
- A low `cover` on a `primary` button can cost its label the contrast it was made for; the design rules ask for 0.6 or more.
- The label on a `Panel` is its caller's to check, because ui does not know the picture.
- `Tabs`, the small controls and list rows take none of this: they have no surface of their own.

## Turned down

- `blur` on controls: a native button would have to leave the system's glass for a difference nobody sees at that size.
- Separate `surface` and `tint` settings beside `material`: the variant chooses the color and the theme the surface already.
- A `material` prop on `Bar` or `Card`, for blocks on pictures: it reopens the way around the theme that decision 0011 closed.
- A `look` prop on controls, bars and popups, built with the three looks that decision 0015 turned down: with one look per
  theme there is nothing left for it to choose.
