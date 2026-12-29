# 0019 Shell UI has a material for each layer, and Panel replaces Bar

2026-12-29. Superseded by [0020](0020-layers-and-glass.md).
Amends [0011](0011-card-and-bar-replace-surface.md), [0014](0014-materials-per-appearance.md),
[0016](0016-cover-scope-and-panel.md), [0010](0010-unified-material-registry.md), [0013](0013-derived-material-scale.md)
and [0018](0018-css-before-wgsl.md).

## Context

Shell UI is the translucent theme, yet its page and cards were opaque, and its modals and overlays shared one material.
Only bars and popups let anything through, so the layers did not read as layers.

`Bar` and `Panel` drew the same thing, a pane of material. They differed in a divider, a corner radius and who picks the
material, which is a property of where a pane sits and no reason for two components.

## Decision

1. **Shell UI's layers each have their own look,** the same in both appearances:

   | Layer     | Drawn with                                                                   |
   | --------- | ---------------------------------------------------------------------------- |
   | `base`    | The window's `sidebar` backdrop, the system material `linen` copies on macOS |
   | `content` | `mica`                                                                       |
   | `chrome`  | `mist`                                                                       |
   | `modal`   | `frost`                                                                      |
   | `float`   | `frost`                                                                      |

2. **`base` still takes no `material`.** What lies behind the page is the window, so its material is
   `ui.window.backdrop`. A theme lets it through with a translucent `layer-base-bg`. `content` takes one, which amends
   point 7 of 0011. ui draws it in CSS on the card's own view, always at the density of the recipe. The controls on a
   card keep their own material. Shell UI's cards cast a shadow that reaches less far than that of an overlay; a card inside
   another material goes without.
3. **Where the window has no backdrop the root view paints `bg-background`,** and the page on it comes out
   as a plain color. High contrast turns the page and the cards opaque.
4. **`Bar` is gone.** `Panel` with an `edge` is window chrome: the theme's chrome material, square. A bar has a divider on its
   content side; a sidebar is set off by its color, and has the line under high contrast alone, where that color is the
   page's. With `overWindow` it shows the window's backdrop, and its own material where there is none. Without an `edge` it is a free pane in the same material: a toolbar that floats is
   still a toolbar, and what it lies on should stay visible.
5. **A `Panel` can be adjusted, not only named:** besides `cover` and `blur` it takes `intensity`, which wins over its scope,
   and `tint`, the color of what covers. The backend stays with the scope. Refraction, dispersion and grain stay in the
   theme, because only WGSL draws them and a panel would look different on each backend. With any of the four ui draws the
   panel itself, as 0016 has it for `blur`: over a system material `intensity` changed nothing and a low `cover` hid more.
6. **`ProgressiveBlur` is a component of its own.** The count stays at 25 atoms.
7. **The materials are listed from see-through to nearly opaque:** `glass-clear`, `glass`, `mist`, `frost`, `pearl`,
   `acrylic`, `linen`, `mica`. This replaces point 7 of 0014. The order is that of the light appearance; `frost` and
   `pearl` are level, and dark `linen` is a little clearer than its place.
8. **A theme names materials and does not change them.** `ui.controls.materials` and its `preferShader` are gone: no theme used
   them, and a name that means the same in every theme is worth more. This amends point 3 of 0010, point 6 of 0013 and
   point 3 of 0018. WGSL stays, for hosts where CSS cannot blur and for an explicit `backend`.

## Why

Overlays share the `frost` of modals. Popups were `pearl` and tooltips and toasts `acrylic` before; both came out brighter than
the warm page and its cards, and `linen`, tried in their place, was too dark.

A card is `mica` in the warmth of the page (`ui.layers.content.tint`): the neutral tone of the material looked gray on it.

The dark page covers 75% of the window's backdrop, because at 50% it came out in the very tone of `mica`.

The window's backdrop is `sidebar`. It lets little of the desktop through in light appearance; `popover`, which `mist` copies,
was tried and let too much through.

`Card` has no `inset` variant any more: no component and no page needed a recessed card, and in dark its light veil looked
raised.

A card holds what people read. A translucent fill without a blur let the text and shapes behind it run through its own
text, so it takes the densest material. Cards are many and scroll, so none gets a shader or a system view, and the user's
intensity, which would thin them, leaves them alone. `mica` is so dense that glass on it does not turn muddy, so the rule
that a material is drawn once does not count a card as one. A card inside another material is still solid.

`mica` is close to the tone of the page, so an edge line alone left the cards flat. In dark the shadow is much denser, because the page is nearly black and a light one is lost on it.

Decision 0016 turned down `tint` on controls because their variant chooses the color. A `Panel` has no variant, and the picture
under it is its caller's, so the caller is the one who can pick a color that suits it.

macOS has one material for a title bar and another for a sidebar. With one `chrome.material` the Apple theme drew both as a
popover, so `chrome` got `sideMaterial`. A theme that extends another and names only `material` changes both, so that
it never keeps a parent's sidebars by accident. Apple's `float` named no material and took
the base theme's, a page header in light and a sidebar in dark; it is `glass` now, which the system draws for its own popovers.

WinUI and Material follow their systems' own values. WinUI's navigation pane is clear and shows Mica, whose fallback is a plain
color; the content beside it is a lighter layer; what lies over content is acrylic; a dialog is solid. Material's surfaces are
the container tones of Material 3, with sidebars in the tone of a scrolled app bar, so that they differ from the page.

A panel cannot see what is painted behind it, so `overWindow` is said by its caller. Drawn clear on its own accord, a sidebar in
a picture of an app would vanish. A theme's window backdrop is asked for on every desktop, not only on its own: NSH draws it with the
host's nearest material, so WinUI on macOS has a system material in place of Mica and not its plain color. An app that chose CSS or WGSL for its materials has no window backdrop, because only the system draws one.

## Consequences

- Text on the page is checked over the page as it is drawn without a backdrop. Behind a real backdrop the system keeps
  the tone near that, but the exact contrast depends on the desktop. Text on a card is checked on `mica`.
- Apple and Material keep their opaque pages and cards. WinUI's page is translucent over Mica, and its cards are opaque.

## Turned down

- A translucent fill without a blur on `content`: what lies behind runs through the text.
- Keeping `Bar` as an alias of `Panel`: nothing is released yet.
- A translucent root without a backdrop: it would show the bare window.
