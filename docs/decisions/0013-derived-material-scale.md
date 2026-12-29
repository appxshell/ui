# 0013 Ten materials derived from glass, from bright to dark

2026-12-24. Superseded by [0020](0020-layers-and-glass.md).
Amends [0012](0012-base-and-fixed-materials.md). Amended by
[0014](0014-materials-per-appearance.md): a layer takes a material per appearance, a macOS window draws no tinted glass, and the
materials are no longer ordered from bright to dark. Amended by [0015](0015-filled-glass-controls.md): six derived materials
are left, and none is ever built on `glass-clear`. Amended by [0017](0017-solid-end-of-intensity.md): WGSL and CSS turn nearly solid from 50% to 100%.
Amended by [0018](0018-css-before-wgsl.md): CSS comes before WGSL everywhere. Amended by [0019](0019-materials-by-layer.md): a theme
no longer changes a material's optics or puts WGSL first.

## Context

The five fixed materials of decision 0012 had no relation to each other: nearly all of them drew the tone of `glass`, and
no name said whether it was brighter or darker than the next. Shell UI needs a set of its own that a designer can pick
from by tone, in light and dark appearance, with the known system materials in it. And because decision 0012 pinned
them, the user's glass intensity moved two materials and left the rest of the interface still.

## Decision

1. **They are derived, not fixed.** Every one is built on `glass` at 50% intensity, where it equals its recipe, and
   follows the user's intensity from there. This reverses points 2 and 4 of decision 0012. One curve moves them all:
   `glassVeil()`, the opacity of light `glass` relative to 50%, scales the opacity of the face, and the blur follows the
   blur curve of `glass` in proportion. Below 50% a sharp core comes in, as it does in `glass`. The user's base material
   changes them too: on `glass-clear` the same recipe keeps its color at 40%, 65% and 95% of its opacity (0%, 50% and
   100%), and its blur follows the clear curve. Those shares are a choice and not a measurement: thinner than on `glass`
   throughout, dense enough to tell the ten apart. Following the opacity of light `glass-clear` instead (27%, 45% and
   90%) left them too close to each other. One share for all ten keeps their order.
2. **Ten derived materials**, in the order of `DERIVED_MATERIALS`: `pearl`, `acrylic`, `frosted`, `mica`, `mist`,
   `linen`, `silver`, `titanium`, `smoked` and `obsidian`. Over a plain page each is darker than the one before it, in
   both appearances and in the shader as well as in CSS.
3. **System materials keep their system names.** `acrylic` and `mica` take blur, saturation, grain and light tone from
   WinUI's published values where it has them. In dark appearance the scale wins: they are lighter than Windows draws them.
4. **Every face is a neutral gray.** The ten differ in tone, in how much they let through, and in grain and rim, never in
   hue. Color comes from the backdrop or from a `tint` that a component passes, so a theme color or the system's
   background can later color all ten in one way.
5. **Native draws a system material where one has the tone,** named per appearance and platform in the face (`system`):
   macOS `headerView`, `titlebar`, `popover` and `sidebar`, iOS `thick`, `thin` and `chrome`. WGSL and CSS copy the
   macOS one, from captures over black, gray, white and blue. Every other face is `glassEffect: "regular"` plus a tint
   (`nativeTint`), which fills the gaps in the scale. The intensity scales the tint; the system sets the thickness.
   On `glass-clear` every face is `glassEffect: "clear"` plus the thinned tint, because a system material has no clear form.
6. **The system comes first for every material,** the base ones included: a system material or system glass, then WGSL,
   then CSS. This amends decision 0010, which put WGSL first for `acrylic` and `mica`. A system material stays as the
   system draws it and does not follow the user's intensity; on system glass the intensity moves the tint. A theme can
   put the shader first with `preferShader: true`.
7. **Windows' own Mica and Acrylic come before copies.** `windowProps("mica")` and `windowProps("acrylic")` put them
   behind a whole window, and `acrylic` on a popup is the system's flyout blur. NSH offers neither to a view in a window.
8. **Defaults do not change:** bars stay `mist`, modals `frosted`, the window `mica`.

## Why

Measured over white, the macOS panel materials (`titlebar`, `menu`, `popover`, `sidebar`, `headerView`, `hudWindow`) all
land between 0.89 and 1.00, and those of iOS between 0.95 and 0.97. Over black in dark appearance they land between 0.07
and 0.20. So the system covers the bright end of the light scale and the dark end of the dark one, and no more: a scale
of ten needs tinted glass in between. That is also why `smoked` leaves the platform's backdrop in light appearance:
`hudWindow` is near 0.94 there, brighter than `linen`.

One curve is used in both appearances because dark `glass` gets darker toward 100%, not denser, which would move the
materials against each other. Sharing it also keeps the order at every intensity, and a test checks that.

## Consequences

- A component that uses a derived material must stay readable from 0% to 100%, not at one set of values.
- Where the system has material or glass, that is what users see. Older systems without that glass draw
  WGSL in a window for the gaps, and the platform's nearest backdrop in a popup, where the tone is the system's.
- On macOS and iOS the app's intensity shows little: `glass` and `glass-clear` follow the system's own setting, and of the
  ten only those drawn as tinted glass move. WGSL and CSS follow it in full.
- NSH's Sheet passes no platform props to its panel, so a sheet draws tinted glass where a dialog draws the system
  material.
- Native tints were set with the system's glass slider at 50%, on macOS and in the iOS simulator. At another system setting the tones shift
  together with the glass.
- `muted-foreground` falls below 4.5:1 on `smoked` and `obsidian` in light appearance, and on `pearl` and `acrylic` in
  dark appearance above 50%. `mist` and `frosted`, which bars and modals use, pass at every intensity.

## Turned down

- A slight hue per material (cool `silver`, warm `titanium`): it would clash with a theme color laid over the scale.
- Materials pinned at every intensity (decision 0012): the slider then left bars and dialogs still.
- `satin`, `aluminium` and `amber` as names: satin says nothing about tone, aluminium has two spellings, and amber names a
  hue in a scale of tones.
- Tinted glass for every face: it ignores the materials the system already offers, and shapes behind it stay sharp.
- The shader first for all ten: it follows the intensity in blur and tone, but it replaces materials the system already
  offers, and on iOS each glass costs a picture of the whole window per frame.
- Fading a system material with the intensity by its opacity: it is the system's material, and it stays as it is.
- Native at 50% and the shader elsewhere: changing the backend remounts the content, which would drop a drag of the
  intensity slider that sits on a material itself.
- Leaving the ten alone when the user prefers `glass-clear`: bars and modals use them, so the choice would hardly show.
- Curves fitted per material: there is no native capture to fit them on, and ten curves could cross.
- A name for each macOS material (`sidebar`, `popover`, `hud`): their tones are nearly the same, so the names would not
  tell them apart.
- Even steps in light appearance: `acrylic`, `frosted` and `mist` would turn gray against the page.
