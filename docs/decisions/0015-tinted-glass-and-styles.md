# 0015 Tinted glass in three styles, and a product color deep enough for its label

2026-12-27. Accepted. Amends [0014](0014-materials-per-appearance.md), [0013](0013-derived-material-scale.md) and
[0007](0007-filled-control-labels.md).

## Context

Shell UI is meant to come in two forms: **Glass**, where the page shows through bars, overlays and controls, and
**Regular**, the same layout in opaque color. Products share one look and differ by their product color.

Decision 0013 made ten materials. Six of them copy a look people know, and every one of the six works as a background in
both appearances. The other four, `silver`, `titanium`, `smoked` and `obsidian`, filled the dark end of the scale in light
appearance only: secondary text did not read on two of them, and in dark appearance three had the tone of a system material
that another name already draws. What was missing was glass for the button that has to stand out.

A material button lets some of the page through, so its label has about 0.3 less contrast than on the solid button. Under
decision 0007 the label on a product color could sit at 3:1 to 4.5:1, which leaves nothing for a material to take.

## Decision

1. **Six derived materials stay,** `mist` to `mica`. `silver`, `titanium`, `smoked` and `obsidian` are gone, without
   aliases. In dark appearance Shell UI takes `pearl` for bars and `linen` for modals and overlays: the same system
   materials as before. In the Glass form the six are the backgrounds, thinner or denser; each keeps its calibrated look
   and is not computed from one strength value.
2. **One more material, `glass-tinted`,** for the button that has to stand out. It is stained with the control's whole
   color. Without a color it is gray: dark on a light page, light on a dark one. A theme whose `primary` is a gray, as in
   Ink, keeps the material's own gray.
3. **It behaves like stained glass, not like paint.** On a light page it takes light away from what lies behind, so
   content behind makes it darker and never paler. In dark appearance a pale color only adds light, and a deep one under a
   white label only takes it away. The label therefore keeps its contrast over any gray backdrop.
4. **Three styles of it,** chosen once for the whole app with `Preferences.material.style`, never per button:
   `crystal` is thin and clear with a colored edge, `lens` is a thick dome lit from above, `glaze` is a glossy coat with a
   crisp line. `lens` is the default. The system's intensity and `glass-clear` change its blur and rim, not its tone.
5. **Text takes the color of the page:** `background`, or `primary-foreground` and `destructive-foreground` on those
   variants. A theme cannot give this material to a layer, because layers carry the page's text.
6. **WGSL draws the optics; Native and CSS share a likeness of them:** one fill dense enough for the worst backdrop, then
   gradients for the light and inset shadows for the rim, over the system's glass or a blur. System materials are never
   used: every one of them has the brightness of the page. In a macOS window WGSL comes first, as for any material without
   a system material (decision 0014).
7. **An app's product color gets as deep as its label needs.** Where the label on `primary` has less than 5:1, `primary`
   moves along OKLCH lightness until it has: 4.5:1 for body text, and room for what a material lets through. Hue stays, and
   the brand's own color does not change; only the `primary` token of the running app does. This turns around, for product
   colors only, what decision 0007 turned down.
8. **The system's accent is drawn as given,** as are the accents built into themes. They keep the 3:1 of decision 0007.

## Consequences

- Measured on macOS with four product colors in both appearances, over the page, over text and over a vivid picture, every
  label has at least 4.6:1 in all three styles and all three ways of drawing them.
- Native and CSS look flatter than WGSL: they do not bend the page, and their fill is denser.
- The styles are designed on buttons. Panels and overlays need their own check before they take one.
- The Regular form exists today as what transparency turned off gives: solid layers and solid buttons. A tinted button
  then follows its `variant`, so give it `variant="primary"` to keep the emphasis. It also draws solid nested in a
  translucent bar or overlay, under high contrast and in a terminal.
- Apps that named one of the four removed materials have to pick another.

## Turned down

- Two neutral materials, a grainy block and a nearly solid lacquer, tried first under this number and never released: they
  read as colored plastic, because their face was a flat tone with nothing of the glass behind it.
- A fourth, satin style: on a plain light page it could not be told from `crystal`, and its haze repeats what intensity does.
- A fully transparent colored glass: its label fell below 4.5:1.
- A style per button: a view would mix three kinds of glass, and the style would stop saying which product it is.
- Keeping the four removed materials as darker backgrounds: two of them could not carry secondary text.
- `glassEffect` under a tint for Native: measured on macOS 27 in a focused window, `regular` glass drops the color of the
  tint, and `clear` glass turns a product color much darker in dark appearance (`#7B93FF` to `#0018F9`).
- Names for the clear forms of the six derived materials: the user's choice of `glass-clear` already makes every one of
  them clearer.
- Changing the brand's product colors instead: they are also used where no label sits on them.
