# 0020 A theme gives layers color, blur and shadow, and an app asks for glass

2026-12-29. Accepted. Supersedes [0010](0010-unified-material-registry.md), [0012](0012-base-and-fixed-materials.md),
[0013](0013-derived-material-scale.md), [0014](0014-materials-per-appearance.md), [0015](0015-filled-glass-controls.md),
[0016](0016-cover-scope-and-panel.md), [0017](0017-solid-end-of-intensity.md), [0018](0018-css-before-wgsl.md) and
[0019](0019-materials-by-layer.md). What still holds of them is repeated here.
Point 2 is changed by [0028](0028-one-look-for-what-floats.md): what floats is almost opaque.

## Context

ui had eight named materials, four ways to draw each, a WGSL shader, an intensity, scopes, and `cover`, `tint` and `blur` on
panels. Every one was fitted by hand to what a system draws, and still differed from it. Shell UI made every control glass, so
fields and quiet buttons looked wrong on a plain page.

Since then NSH draws the system's glass itself on iOS 26, macOS 26 and Android 13, and a CSS blur on nearly every other host.

## Decision

1. **No named materials.** A layer has a color and an edge line in tokens, and in `ui.layers` a `shadow` and, on `chrome`
   only, a blur: `filter`. Shell UI's values started from the MIT-licensed `solid-glass` project.
2. **Text decides how thick a layer is.** Chrome may be translucent and blurred, overlays, cards and the page
   are opaque. A host that cannot blur gets solid colors.
3. **Every component with a fill takes `glass?: boolean | "clear"`.** The app chooses where; without it nothing changes. All themes
   take it.
4. **`variant` and `tone` decide the color, `glass` the material.** A colored fill becomes the tint of the glass. `"clear"` does not thin a tint,
   because the label is made for that color.
5. **The host's own glass first, then CSS.** `components/core/glass.ts` is the only file that asks which. High contrast and the terminal
   ignore `glass`.
6. **`Panel` with an `edge` is window chrome, `Card` holds content.** `Card` has no `inset` variant. This is what stays of 0011, 0016 and 0019.
7. **An app's product color is made deep enough for its label** to have 5:1, and the system's accent is not. This stays of 0015.

## Why

An app knows what lies behind a control, a theme does not. A theme that made every control glass was wrong on a plain page, and
one that made none was wrong over a picture.

One property with one extra value covers what NSH lets change: the effect, the tint and the blur. The tint follows from the
variant, and the blur from the theme. `"clear"` is the one thing that depends on the picture.

A layer as plain CSS looks the same on every platform and can be tuned by editing numbers in one file.

## Consequences

- Gone: `Preferences.material`, `MaterialScope`, `windowProps`, `cover`, `tint`, `intensity`, `blur` and `material` on
  components, `ui.window.backdrop`, `ui.controls.material`, `material`, `sideMaterial`, `tint` and `border` of a layer, and
  `glass-tint` and `glass-rim`. A theme file with the old fields of a layer is rejected on import, and the other old fields are ignored.
- An app writes `<Window id="main">` in place of `<Window id="main" {...windowProps()}>`.
- Without the system's glass there is no refraction. iOS and macOS before 26 draw a `backdropFilter` of a control as a grayer system material.
- Android's own glass stays light in a dark app, so there ui tints it.
- On Android the cost of drawing blurs doubles with each one in reach of the others (measured with NSH 0.11.1), so a screen keeps to a dozen.

## Turned down

- A kit module of glass components: the same components, twice.
- ui's own WGSL glass: it pictures the page again on every frame that moves, at about twenty times the CPU of the other two.
- Glass by default under Shell UI and Apple: controls on a plain page have nothing to let through.
- More values, such as a thickness, a tint or a blur radius: each app would tune its own, and no two would match.
