# ColorPicker

The spec summary for ColorPicker, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0").

## Wraps

nsh/base `ColorPicker` with `ColorArea`, `ColorSlider`, `ColorField`, `ColorSwatch` and `ColorEyeDropper`, which keep one color among them, and `Menu` for the format.

## Parts

| Part        | What it is                                                     |
| ----------- | -------------------------------------------------------------- |
| `container` | The parts, one under the other                                 |
| `area`      | Saturation and brightness                                      |
| `panel`     | The corners of the area                                        |
| `slider`    | A slider: hue, and opacity with `alpha`                        |
| `track`     | Its track, over a checkerboard for opacity                     |
| `thumb`     | The ring on the area and the sliders                           |
| `row`       | The sliders between the preview and the dropper; the swatches  |
| `preview`   | The color as it is                                             |
| `field`     | The value, a field as Input is, in cells with a line between   |
| `format`    | Opens the menu of formats                                      |
| `text`      | The value as hex text, the opacity in it                       |
| `number`    | One channel; opacity, a percent, with `alpha`                  |
| `dropper`   | Picks a color from the screen; hidden where the system can not |
| `swatch`    | A color to choose with one press                               |

## Props

The props are in [color-picker.md](../../../docs/reference/color-picker.md).

## Looks

- The ring of a thumb is light with a dark line, or the other way round, so it shows on any color.
- The current swatch has a ring in `primary-ink`, a focused one in `ring`.

## Acceptance

1. A swatch and the area each set the color.
2. The hue slider answers a drag.
3. Alpha adds a slider, and disabled stops every part.
4. Another format shows its channels, a number typed in one sets the color, and `formatted` stays as `format` says.
5. The fill of the format is as far from the start of the field as from its top and bottom.
