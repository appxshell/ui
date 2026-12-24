<!-- Generated from docs/reference/date-time-field.md by `bun run fix`. Do not edit by hand. -->

# DateTimeField

Segmented time/date entry wrapping `nsh/base` `TimeField` with optional OS mobile picker delegation (`xshell-ui`).

## Usage

Capture a time (`"HH:mm"`) or date/date-time value obeying the active theme's `fieldEdge` and `FieldContext` validation/disabled state. Inside a `Field`, the field label names an unlabeled segmented or native picker.

Search terms: time field, time input, date picker, clock, schedule.

## When not to use

| Need                                     | Use instead |
| ---------------------------------------- | ----------- |
| Free-form text entry                     | `TextField` |
| Choosing from a fixed list of time slots | `Select`    |

## API

### `DateTimeFieldProps`

| Name                                                                         | Type                                 | Default            | Description                                                                             |
| ---------------------------------------------------------------------------- | ------------------------------------ | ------------------ | --------------------------------------------------------------------------------------- |
| `mode`                                                                       | `"date" \| "time" \| "dateTime"`     | `"time"`           | Picker mode (full date/dateTime picker activates on registered native mobile adapters). |
| `value`                                                                      | `string`                             | —                  | Controlled value (`"HH:mm"`, `"YYYY-MM-DD"`, or `"YYYY-MM-DDTHH:mm"`).                  |
| `defaultValue`                                                               | `string`                             | `"09:30"`          | Initial value when uncontrolled.                                                        |
| `onChange`                                                                   | `(event: { value: string }) => void` | —                  | Runs when a segment or native picker value changes.                                     |
| `min`, `max`                                                                 | `string`                             | —                  | Lower and upper time/date bounds.                                                       |
| `precision`                                                                  | `"minute" \| "second"`               | `"minute"`         | Smallest unit edited by the segmented time field.                                       |
| `hourCycle`                                                                  | `"h12" \| "h23"`                     | `localeSettings()` | 12- or 24-hour clock for the segmented field (follows system/region `hourCycle`).       |
| `minuteInterval`                                                             | `number`                             | —                  | Minute step (1–30, divisor of 60) for native mobile pickers.                            |
| `icon`                                                                       | `boolean`                            | `true`             | Shows a leading clock icon on the segmented field.                                      |
| `native`                                                                     | `boolean`                            | theme/host default | Overrides native mobile picker delegation.                                              |
| `invalid`, `disabled`                                                        | `boolean`                            | `false`            | Inherits from `FieldContext` when inside `<Field>`.                                     |
| `accessibilityLabel`, `accessibilityDescribedBy`, `class`, `style`, `testID` | —                                    | field label        | Accessibility (name defaults to `Field` label) and styling props.                       |

## Examples

```tsx
import { DateTimeField, Field } from "xshell-ui";

<Field label="Maintenance window">
  <DateTimeField value={schedule()} onChange={({ value: v }) => schedule.set(v)} />
</Field>;
```
