<!-- Generated from docs/reference/color-picker.md by `bun run fix`. Do not edit by hand. -->

# ColorPicker

Choosing any color: an area, sliders, its value as text, and swatches (`ColorPicker`) (`xshell-ui`).

## Usage

Let the user mix a color of their own: the color of a label, a calendar or a brush. They drag in the area and on the sliders, type the value, or, where the system can, pick it from the screen.

It is large, so put it in a `Popover` behind a button that shows the color, unless choosing the color is what the page is for. Offer the colors that go with your design as `swatches`; a name for each is what a screen reader says.

`onChange` runs while the user drags: show the color from it. Save in `onChangeEnd`. Set `alpha` only where a translucent color makes sense.

Search terms: color picker, colour, palette, swatch, eyedropper, hue, hex, opacity.

## When not to use

| Need                                | Use instead                         |
| ----------------------------------- | ----------------------------------- |
| One of a few set colors             | `RadioGroup`                        |
| A color typed by people who know it | `Input`                             |
| The app's own colors                | the tokens of the [theme](theme.md) |

## API

### `ColorPickerProps`

| Name                                             | Type                                          | Default     | Description                                                                                        |
| ------------------------------------------------ | --------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------- |
| `value`                                          | `string`                                      | —           | The color, as CSS writes it, when the app keeps it.                                                |
| `defaultValue`                                   | `string`                                      | black       | The color at first.                                                                                |
| `onChange`                                       | `BaseColorPickerProps["onChange"]`            | —           | The color changed, also while the user drags. `event.formatted` is written as `format` says.       |
| `onChangeEnd`                                    | `BaseColorPickerProps["onChangeEnd"]`         | —           | The user is done with a change: save here.                                                         |
| `format`                                         | `BaseColorPickerProps["format"]`              | `"hex"`     | How the text field and `formatted` write the color.                                                |
| `alpha`                                          | `boolean`                                     | `false`     | Lets the user set the opacity.                                                                     |
| `swatches`                                       | `readonly { color: string; name?: string }[]` | —           | Colors to choose with one press.                                                                   |
| `disabled`                                       | `boolean`                                     | `false`     | Inherits from `FieldContext`.                                                                      |
| `accessibilityLabel`, `accessibilityDescribedBy` | —                                             | field label | What a screen reader says.                                                                         |
| `class`, `style`, `testID`                       | —                                             | —           | Styling and test hooks. The parts take `<testID>-area`, `-hue`, `-alpha`, `-value` and `-dropper`. |

## Examples

```tsx
import { Button, ColorPicker, Popover } from "xshell-ui";

<Popover trigger={<Button label="Label color" />}>
  <ColorPicker
    accessibilityLabel="Label color"
    value={color()}
    onChange={({ formatted }) => color.set(formatted)}
    onChangeEnd={({ formatted }) => save(formatted)}
    swatches={[
      { color: "#3b82f6", name: "Blue" },
      { color: "#22c55e", name: "Green" },
    ]}
  />
</Popover>;
```
