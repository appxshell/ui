# 0015 One look per theme, glass controls filled with their color, and a product color deep enough for its label

2026-12-27. Superseded by [0020](0020-layers-and-glass.md).
Amends [0014](0014-materials-per-appearance.md), [0013](0013-derived-material-scale.md) and
[0007](0007-filled-control-labels.md). Amended by [0016](0016-cover-scope-and-panel.md): `cover` replaces the
`material` prop of controls.

## Context

Until now glass was something Shell UI had and other themes mostly did not, and a control was glass only where an app asked
for it, so one screen mixed three or four treatments. Shell UI is to be known by its glass, while the Apple, WinUI and
Material themes are there to look like their systems.

Decision 0013 made ten materials. Six of them copy a look people know, and every one of the six works as a background in
both appearances. The other four, `silver`, `titanium`, `smoked` and `obsidian`, filled the dark end of the scale in light
appearance only: secondary text did not read on two of them, and in dark appearance three had the tone of a system material
that another name already draws. What was missing was glass for the button that has to stand out: a primary button
of glass had a trace of its color and did not read as the main action.

A material button lets some of the page through, so its label has about 0.3 less contrast than on the solid button. Under
decision 0007 the label on a product color could sit at 3:1 to 4.5:1, which leaves nothing for a material to take.

## Decision

1. **Six derived materials stay,** `mist` to `mica`. `silver`, `titanium`, `smoked` and `obsidian` are gone, without
   aliases. In dark appearance Shell UI takes `pearl` for bars and `linen` for modals and overlays: the same system
   materials as before. The six are the backgrounds, thinner or denser; each keeps its calibrated look
   and is not computed from one strength value.
2. **The variant chooses the color, the material chooses how it is drawn.** There is no separate material for the button
   that has to stand out. On glass a `primary` control is filled with the product color and a `destructive` one with
   red; the other variants stay plain glass.
3. **The fill is solid in the middle and thinner at the edge,** down to 72% of its opacity (90% under Shell UI, whose edge
   would otherwise shine more than the controls beside it). The label sits on the same color
   as on the solid button and takes the same foreground, so its contrast does not depend on what lies behind. The page
   shows, and the glass gathers its light, along the edge.
4. **The fill is a layer of ui's own on every backend:** in the shader on WGSL, and a background color with gradients over
   the blur in CSS and over the system's glass on Native. It is not the system's glass tint, which macOS turns gray in a
   window without focus. The white hairline of light `glass` is much fainter on a fill.
5. **Shell UI's buttons, toggles, segmented controls and fields are capsules.** A text field of several lines takes the
   container radius instead. What takes text is told from what takes a press by the thin line around it and its own tone.
   The theme says so in `button-radius`, `input-radius`, `textarea-radius` and `ui.controls.segmentedCapsule`. In every theme the chosen segment is a plate sliding in a track. Tabs has no variant: the theme's `tabIndicator` decides, and only Apple's `pill` has a track. A track is a
   pane of glass on every backend, and the plate a flat veil on it, darker than the track in light and lighter in dark. A
   raised white plate made the gap around it look uneven beside the bright edge of the glass; a flat one does not.
6. **An app's product color gets as deep as its label needs.** Where the label on `primary` has less than 5:1, `primary`
   moves along OKLCH lightness until it has: 4.5:1 for body text, and room for what a material lets through. Hue stays, and
   the brand's own color does not change; only the `primary` token of the running app does. This turns around, for product
   colors only, what decision 0007 turned down.
7. **The system's accent is drawn as given,** as are the accents built into themes. They keep the 3:1 of decision 0007.
8. **Each theme has one look, and no preference or prop switches it.** `ui.controls.material` says whether controls are
   `glass` or have the theme's own fill (`none`, also what a theme gets that writes nothing). Only Shell UI says `glass`. ui's
   base theme gives bars, modals and overlays their materials, and a theme only names others.
9. **Under Shell UI controls are glass without a prop.** `ghost` controls and read-only fields have no surface and stay bare.
   Glass controls have no outline besides the edge of the glass, except for a line in
   `line-strong` around fields and select triggers and in `line` around tracks. Fields have no variants: on glass `soft` looked
   like the default one; `ghost` did not show that its text can be edited.
10. **Under Apple, WinUI and Material controls have the theme's own fill,** edge and shadow, as their system draws them. A
    translucent fill gets denser over a blur, so its label reads on a picture.
11. **Opaque is not a look.** A host without glass or shaders falls back to a CSS blur, and only high contrast, the terminal
    and a host that cannot blur draw solid. Under high contrast quiet fills written as a veil of ink become opaque colors.

## Consequences

- Solid and glass buttons of one variant differ only at the edge, so high contrast, a terminal and
  nesting in a translucent layer all keep the emphasis.
- Native, WGSL and CSS look alike, because the fill covers most of what they draw differently.
- Over a picture in the product color a primary button blends in, as a solid one does.
- An app that wants glass controls takes Shell UI, or a theme of its own that says `glass`.
- A control inside a glass bar or overlay has the theme's own fill until materials can stack.
- A long list of glass controls costs a backdrop each; such rows use `ghost`.
- Checked in macOS windows. iOS, Android and Windows still need a look on a device.
- Apps that named one of the four removed materials have to pick another.

## Turned down

- An opaque Solid look beside a separate choice of `glass` or `glass-clear`: four combinations for three useful results, and
  the opaque one looked like no system.

- Three looks, Default, Glass and Clear, in every theme behind one preference, built under this number and never released:
  twelve combinations to design and check for four that were wanted. Glass on Apple, WinUI and Material looked like neither
  the system nor Shell UI, and a flat Shell UI lost what it is known by.
- A clear form of everything, built on `glass-clear`: small text on it did not read over a vivid page, and at the 75% intensity
  that made it readable it looked like `glass`.
- Two neutral materials, a grainy block and a nearly solid lacquer, tried first under this number and never released: they
  read as colored plastic, because their face was a flat tone with nothing of the glass behind it.
- A material `glass-tinted` of stained glass in three styles, `crystal`, `lens` and `glaze`, one per app, also tried under
  this number and never released: it was a second way to say `primary`, the styles competed with the product color for what
  an app looks like, and each backend needed its own imitation of the optics.
- A fill of even opacity: opaque it is the solid button, and thinner its label loses contrast on some backdrops.
- Keeping the four removed materials as darker backgrounds: two of them could not carry secondary text.
- `glassEffect` under a tint for Native: it turns gray without focus. Measured on macOS 27 in a focused window, `regular`
  glass drops the color of the tint, and `clear` glass turns a product color much darker in dark appearance (`#7B93FF` to
  `#0018F9`).
- Changing the brand's product colors instead: they are also used where no label sits on them.
