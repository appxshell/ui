<!-- Generated from docs/reference/date-time-input.md by `bun run fix`. Do not edit by hand. -->

# DateTimeInput

Date and time entry. Time mode is segmented entry wrapping `nsh/base` `TimeField`; date and dateTime modes wrap `nsh/base` `DatePicker`'s trigger and popup calendar (a sheet on touch). On mobile with native delegation, `DateTimeInput` delegates to the system date and time picker instead. All modes obey the active theme's `fieldEdge` and `FieldContext` validation/disabled state.

## Usage

Let the user enter a time (`"HH:mm"`), a date (`"YYYY-MM-DD"`) or a dateTime (`"YYYY-MM-DDTHH:mm"`) value. Inside a `Field`, the field label names the unlabeled segmented entry, trigger or native picker. Date modes show the value in the system's short date format and hour cycle, as [`shortDate` and `shortDateTime`](https://github.com/appxshell/ui/blob/main/docs/reference/theme.md#dates-and-times) do, and the calendar's names in the active locale; an app lists its languages in `nsh.json` (`locales`) so NSH bundles their data (an unbundled language formats as English). Date bounds disable days outside them, and picked or edited values outside the bounds clamp to the nearest allowed value; a date-only `max` includes the whole day in dateTime. A value that does not fit the mode shows the placeholder. Controlled and uncontrolled values are shown as given.

Search terms: time field, time input, date picker, date entry, calendar popup, clock, schedule.

## When not to use

| Need                                     | Use instead                |
| ---------------------------------------- | -------------------------- |
| Free-form text entry                     | `Input`                    |
| Choosing from a fixed list of time slots | `Select`                   |
| A full-page month calendar               | The calendar kit component |

## API

### `DateTimeInputProps`

| Name                                                                         | Type                                 | Default                                  | Description                                                                                                                                                                                        |
| ---------------------------------------------------------------------------- | ------------------------------------ | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                                                                       | `"date" \| "time" \| "dateTime"`     | `"time"`                                 | Time is segmented entry; date and dateTime open the DatePicker calendar popup (a sheet on touch); native delegation uses the system picker.                                                        |
| `value`                                                                      | `string`                             | —                                        | Controlled value (`"HH:mm"`, `"YYYY-MM-DD"`, or `"YYYY-MM-DDTHH:mm"`; seconds included when `precision` is `"second"`).                                                                            |
| `defaultValue`                                                               | `string`                             | `"09:30"` for time; empty for date modes | Initial value when uncontrolled.                                                                                                                                                                   |
| `onChange`                                                                   | `(event: { value: string }) => void` | —                                        | Runs when a segment, native picker or date picker value changes. Out-of-range values are never emitted.                                                                                            |
| `min`, `max`                                                                 | `string`                             | —                                        | Lower and upper bounds. Date modes disable days outside them; picked or edited values outside the bounds clamp to the nearest allowed value; a date-only `max` includes the whole day in dateTime. |
| `precision`                                                                  | `"minute" \| "second"`               | `"minute"`                               | Smallest unit edited by the time field and the dateTime popup's time field; not used by date mode or the native picker.                                                                            |
| `hourCycle`                                                                  | `"h12" \| "h23"`                     | `localeSettings().hourCycle`             | Hour format, `"h12"` or `"h23"`, for the time field and dateTime popup; not used by date mode or the native picker, which follows the system.                                                      |
| `minuteInterval`                                                             | `number`                             | —                                        | Minute step (1–30, divisor of 60) for the native mobile picker only.                                                                                                                               |
| `icon`                                                                       | `boolean`                            | `true`                                   | Shows a leading icon: a calendar for date/dateTime and a clock for time.                                                                                                                           |
| `native`                                                                     | `boolean`                            | theme/host default                       | Overrides native mobile picker delegation.                                                                                                                                                         |
| `invalid`, `disabled`                                                        | `boolean`                            | `false`                                  | Inherits from `FieldContext` when inside `<Field>`.                                                                                                                                                |
| `accessibilityLabel`, `accessibilityDescribedBy`, `class`, `style`, `testID` | —                                    | field label                              | Accessibility (name defaults to `Field` label) and styling props for the segmented field or date trigger.                                                                                          |
| `glass`                                                                      | `boolean \| "clear"`                 | `false`                                  | Draws the field and its calendar as glass; under a `"clear"` field the calendar is not clear. An error keeps its red edge.                                                                         |

## Examples

```tsx
import { DateTimeInput, Field, FieldLabel } from "xshell-ui";

<Field>
  <FieldLabel>Maintenance window</FieldLabel>
  <DateTimeInput value={schedule()} onChange={({ value: v }) => schedule.set(v)} />
</Field>;

<Field>
  <FieldLabel>Release date</FieldLabel>
  <DateTimeInput mode="date" value={releaseDate()} onChange={({ value: v }) => releaseDate.set(v)} />
</Field>;

<Field>
  <FieldLabel>Starts at</FieldLabel>
  <DateTimeInput
    mode="dateTime"
    precision="second"
    min="2026-12-10T09:30"
    max="2026-12-20T17:00"
    value={startsAt()}
    onChange={({ value: v }) => startsAt.set(v)}
  />
</Field>;
```
