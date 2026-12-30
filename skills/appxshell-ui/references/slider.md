<!-- Generated from docs/reference/slider.md by `bun run fix`. Do not edit by hand. -->

# Slider

Single-value and two-thumb range slider wrapping `nsh/base` `Slider` (`xshell-ui`).

## Usage

Choose a value, or a `[start, end]` range, where the position matters more than the exact number, along a horizontal or vertical track with optional tabular readout and haptic detents. Inside a `Field`, the field label names an unlabeled slider. In a range each thumb needs its own name: `startAccessibilityLabel` ("Minimum price") and `accessibilityLabel` ("Maximum price").

Search terms: range, scrubber, slider, volume, numeric track.

## When not to use

| Need                     | Use instead |
| ------------------------ | ----------- |
| Exact numeric input      | `Input`     |
| Read-only completion bar | `Progress`  |

## API

### `SliderProps<V extends SliderValue = number>`

| Name                                                   | Type                             | Default              | Description                                                                                  |
| ------------------------------------------------------ | -------------------------------- | -------------------- | -------------------------------------------------------------------------------------------- |
| `value`, `defaultValue`                                | `number \| [number, number]`     | `min`                | Controlled or initial uncontrolled value (single number or `[start, end]` range).            |
| `onChange`                                             | `(event: { value: V }) => void`  | —                    | Runs continuously while dragging or stepping.                                                |
| `onChangeEnd`                                          | `(event: { value: V }) => void`  | —                    | Runs once on release or step end.                                                            |
| `min`, `max`, `step`                                   | `number`                         | `0` / `100` / `1`    | Numeric bounds and step increment.                                                           |
| `orientation`                                          | `"horizontal" \| "vertical"`     | `"horizontal"`       | Track axis.                                                                                  |
| `length`                                               | `number`                         | `136`                | Track height in points when `orientation="vertical"`.                                        |
| `disabled`                                             | `boolean`                        | `false`              | Inherits from `FieldContext`.                                                                |
| `valueVisible`                                         | `boolean`                        | `false`              | Displays a live tabular numeric readout (updates in both controlled and uncontrolled modes). |
| `formatValue`                                          | `(value: number) => string`      | locale integer       | Custom formatter per endpoint (defaults to `Math.round(v).toLocaleString(locale())`).        |
| `renderThumb`                                          | `BaseSliderProps["renderThumb"]` | —                    | Custom thumb renderer.                                                                       |
| `accessibilityLabel`                                   | `string`                         | field label          | The slider's name; of a range, the name of its end thumb.                                    |
| `startAccessibilityLabel`                              | `string`                         | `accessibilityLabel` | The name of a range's start thumb.                                                           |
| `accessibilityDescribedBy`, `class`, `style`, `testID` | —                                | —                    | Accessibility and styling props.                                                             |
| `ref`                                                  | `BaseSliderProps["ref"]`         | —                    | Gives the slider's `SliderRef` methods, including focus on the control or a thumb.           |
| `glass`                                                | `boolean \| "clear"`             | `false`              | Draws the groove as glass; the chosen part keeps its color.                                  |

## Examples

```tsx
import { Slider } from "xshell-ui";

<Slider value={gain()} onChange={({ value: v }) => gain.set(v)} valueVisible formatValue={(v) => `${Math.round(v)}%`} />
<Slider<[number, number]>
  defaultValue={[25, 75]}
  startAccessibilityLabel="Minimum price"
  accessibilityLabel="Maximum price"
  valueVisible
/>
```
