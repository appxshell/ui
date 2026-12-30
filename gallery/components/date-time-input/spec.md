# DateTimeInput

Time entry wraps `nsh/base` `TimeField`; date and dateTime entry wrap `nsh/base` `DatePicker`'s trigger and popup (a sheet on touch), obeying `fieldEdge` and Pointer/Touch control heights. Native mobile delegation uses the system picker.

## Parts

`container`, `trigger`, `face`, `segment`, `separator`, `popupSeparator`, `leading`, `value`, `placeholder`, `popup`, `calendar`, `calendarHeader`, `calendarBody`, `calendarMonth`, `calendarRow`, `timeRow`, `timeField`, `timeLabel`, `weekday`, `day`.

## Acceptance

1. Time mode renders segmented entry with initial value and rejects interaction when disabled.
2. Inside `Field`, the time entry and date trigger are named by the field label (`role:textbox[Maintenance window]` / `role:combobox[Release date]`).
3. Date mode shows `12/24/26`, opens the calendar on click, picks a day and emits the canonical value, and a disabled trigger refuses to open; selecting a day closes the popup and emits once.
4. An uncontrolled date mode with `defaultValue="2026-12-24"` shows its value and records picks in its own state.
5. DateTime mode shows both halves (`12/24/26, 02:30 PM`), picking a day preserves the time half and emits `2026-12-15T14:30`.
6. Min/max bounds disable days outside them; choosing a bounded day or editing a time past a bound clamps to the nearest allowed value and never emits an out-of-range value; a date-only max includes that whole day.
7. Changing the app's language changes the placeholder and the weekday names in the calendar, not the date format, which is the system's.
8. External `mode` and `value` changes update the rendered date trigger and time entry.
9. The Field label focuses the date trigger and its keyboard activation opens the popup; time mode has no label focus target.
10. The days have the corners of a button, so they are circles where buttons are capsules, and lie 4 points inside the panel, as rows do (`control-height` tests).
11. In the sheet of a phone a day stays as wide as it is high, and the time row ends above the home indicator (`phone-panels` tests).
12. Right to left, the hours stay left of the minutes (`language` tests).
13. A date is written in the system's short format whatever language the app is in: `24.12.26` on a German system, `2026/12/24` on a Chinese one.
