# 0014 Materials per appearance, and no tinted glass in macOS windows

2026-12-25. Superseded by [0020](0020-layers-and-glass.md).
Amends [0013](0013-derived-material-scale.md). Amended by
[0015](0015-filled-glass-controls.md): `silver`, `titanium`, `smoked` and `obsidian` are gone, Shell UI takes `pearl` and
`linen` in dark appearance, and point 9 is gone with the derived materials on `glass-clear`.
Amended by [0018](0018-css-before-wgsl.md): CSS comes before WGSL everywhere.
Amended by [0019](0019-materials-by-layer.md): Shell UI has one material per layer in both appearances,
and the materials stand in order from see-through to nearly opaque again (point 7).

## Context

Shell UI gave each layer one material name for both appearances: bars `mist`, modals `frosted`, overlays `glass`. The
system covers the bright end of the scale in light appearance and the dark end in dark appearance (decision 0013), so in
dark appearance both `mist` and `frosted` fell back to `glassEffect` under a tint. Measured on macOS 27 in a window without
focus, that tint keeps only its opacity and loses its color: a dark gray tint made the glass lighter, from `#252523` without
a tint to `#3D3D3C` at 95%. Bars, dialogs and menus came out as nearly the same gray, lighter than the scale says, and
different from what WGSL and CSS draw.

Dialog, Toast, Sheet and popups had a second fault. Their CSS material put its blur in child layers that these hosts never
render, so only a translucent fill was left.

## Decision

1. **A layer's `material` may differ by appearance:** one name, or `{ "light": …, "dark": … }`. An appearance a theme leaves
   out keeps its parent's. `ResolvedTheme.layers` always holds both.
2. **Shell UI uses system materials in both appearances.** Bars are `mist` and `smoked`, modals and overlays `pearl` and
   `silver` (light and dark). This amends point 8 of decision 0013.
3. **Dark `smoked` copies macOS `headerView`,** measured over black, white and blue. It copied iOS `chrome` before, which
   macOS does not have; iOS still draws `chrome`.
4. **In a macOS window a derived material without a system material goes to WGSL, then CSS.** This amends points 5 and 6 of
   decision 0013. The base materials take no tint and stay native. iOS and Android keep tinted glass, and so do popups,
   which cannot run the shader.
5. **`acrylic` and `mica` follow what WinUI draws now, tone included** (`AcrylicBrush.cpp`, `MicaController.h`). Acrylic
   has no saturation step, which point 3 of decision 0013 assumed. In light appearance it is near white and lets the
   backdrop through at 15%; in dark it keeps the color of the backdrop and flattens its lightness, which only WGSL can
   do. Mica keeps a trace of color and no lightness. Neither tries to fit a scale of tones.
6. **A material copies one system material in both appearances,** as the system draws it: `pearl` is `headerView`,
   `frosted` `titlebar`, `mist` `popover` and `linen` `sidebar`. The system adapts each of them to dark. In
   dark appearance `pearl` therefore equals `smoked`, `linen` equals `silver` and `mist` equals `titanium` in tone. Native macOS puts a fill over a system
   material (`macosFill`) only for `acrylic` (over `titlebar`) and `mica` (over `headerView`), in both appearances, to reach the tones of
   Windows. `titlebar` adds no saturation in light, as Acrylic has none. An
   explicit `"native"` and popups use it; a window still takes WGSL first, because a fill dulls the color behind it.
7. **The order is by kinship, not by tone.** This amends point 2 of decision 0013. `DERIVED_MATERIALS` starts with six
   known looks in pairs: gray (`mist`, `linen`), white (`frosted`, `pearl`) and Windows (`acrylic`, `mica`). ui's own
   `silver`, `titanium`, `smoked` and `obsidian` follow, from bright to dark in light appearance. No single measure puts
   all ten in one order in both appearances.
8. **A host that is a single view blurs on that view:** `resolveSurface({ singleView })`, which popups imply.
9. **On `glass-clear` a face has its own native tint** (`clearTint`), fitted to WGSL on that base in a focused window.
   Clear glass has no frost of its own, so the tint for regular glass, thinned, left the whites gray. A window without
   focus is no place to measure this: macOS grays its glass there.

## Consequences

- On macOS the bars, dialogs and menus of Shell UI follow the system's own drawing, not the app's intensity.
- A switch between light and dark keeps the backend on macOS, so a bar does not remount its content.
- `muted-foreground` was the limit for `smoked` in light appearance only; dark `smoked` passes 4.5:1 over the page.
- Themes that write one name work as before. Code that reads `ResolvedTheme.layers.*.material` gets an object.

## Turned down

- Lighter or stronger tints for dark native glass: every tint raised the tone, whatever its color.
- A different system material per appearance, picked for the nearest tone: the two halves of one name then differed in
  clarity, and `linen` was `sidebar` in light but `titlebar` in dark.
- A light fill over the dark system materials, to keep ten different tones in dark: it costs clarity and color, only to
  tell them apart from materials that already have those tones.
- `headerView` for `acrylic`: in light it made `acrylic` the same as `pearl`, and in dark the fill it needed left almost
  no color.
- `hudWindow` under a heavy fill for `acrylic`: right over grays, but it raises the saturation of a pale backdrop to about
  three times that of WGSL. A fill cannot take that back, and a `saturate` filter has no effect on a system material.
- `hudWindow` for dark bars: over a white backdrop it turns light gray, and light text no longer reads.
- The shader first on iOS too: each glass costs a picture of the whole window per frame.
- New material names for "bar" and "overlay" that switch by themselves: a name would no longer mean one tone.
