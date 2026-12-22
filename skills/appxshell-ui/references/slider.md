<!-- Generated from docs/reference/slider.md by `bun run fix`. Do not edit by hand. -->

# Slider

Single-value and two-thumb range slider wrapping `nsh/base` `Slider` (`xshell-ui`).

## Usage

Select a continuous or stepped numeric value or `[min, max]` range along a horizontal or vertical track with optional tabular readout and haptic detents.

Search terms: range, scrubber, slider, volume, numeric track.

## When not to use

| Need                     | Use instead |
| ------------------------ | ----------- |
| Exact numeric input      | `TextField` |
| Read-only completion bar | `Progress`  |

## API

### `SliderProps<V extends SliderValue = number>`

| Name                                                                         | Type                             | Default                  | Description                                                                                  |
| ---------------------------------------------------------------------------- | -------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------- |
| `value`, `defaultValue`                                                      | `number \| [number, number]`     | `min`                    | Controlled or initial uncontrolled value (single number or `[start, end]` range).            |
| `onValueChange`                                                              | `(value: V) => void`             | —                        | Runs continuously while dragging or stepping.                                                |
| `onValueCommit`                                                              | `(value: V) => void`             | —                        | Runs once on release or step end.                                                            |
| `min`, `max`, `step`                                                         | `number`                         | `0` / `100` / `1`        | Numeric bounds and step increment.                                                           |
| `orientation`                                                                | `"horizontal" \| "vertical"`     | `"horizontal"`           | Track axis.                                                                                  |
| `length`                                                                     | `number`                         | `136`                    | Track height in points when `orientation="vertical"`.                                        |
| `disabled`                                                                   | `boolean`                        | `false`                  | Inherits from `FieldContext`.                                                                |
| `showValue`                                                                  | `boolean`                        | `false`                  | Displays a live tabular numeric readout (updates in both controlled and uncontrolled modes). |
| `formatValue`                                                                | `(value: number) => string`      | `` `${Math.round(v)}` `` | Custom formatter per endpoint.                                                               |
| `renderThumb`                                                                | `BaseSliderProps["renderThumb"]` | —                        | Custom thumb renderer.                                                                       |
| `accessibilityLabel`, `accessibilityDescribedBy`, `class`, `style`, `testID` | —                                | —                        | Accessibility and styling props.                                                             |

## Examples

```tsx
import { Slider } from "xshell-ui";

<Slider value={gain()} onValueChange={(v) => gain.set(v)} showValue formatValue={(v) => `${Math.round(v)}%`} />
<Slider<[number, number]> defaultValue={[25, 75]} showValue />
```
