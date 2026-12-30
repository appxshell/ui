# Field

One item of a form, built from parts: a control with its name, description and error.

## Parts

`Field`, `FieldLabel`, `FieldContent`, `FieldDescription`, `FieldError`, `FieldSet`.

## Acceptance

1. The texts are shown with the control, and an error takes the place of the description.
2. `FieldLabel` names the control, and pressing it focuses the control.
3. A `FieldError` without text shows nothing and leaves the field valid.
4. In a row the texts stand before the switch, and pressing the name toggles it.
5. `SegmentedControl` and `ToggleGroup` take the name and the disabled state.
6. An error is announced once as it appears, by `announce` where the platform does not read `role="alert"` by itself.
7. A responsive field follows the width of the window it is in, not of the app's first one.
