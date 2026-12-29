# 0023 Field is built from parts, and inputs are named Input

2026-12-29. Accepted.

## Context

`Field` took `label`, `description` and `error` as props and laid them out itself. A control could not stand before its name, so
Checkbox and Switch had a `label` of their own, with a second set of rules for which name counts. Text entry was called
`TextField` and date entry `DateTimeField`, as if they were a `Field`, while `ShortcutInput` and `Select` were not.

## Decision

1. **A `Field` holds parts:** `FieldLabel`, one control, `FieldDescription` and `FieldError`, with `FieldContent` to stack the texts
   in a row. The order in the code is the order on screen.
2. **The error is stated once.** A `FieldError` with text marks the control as invalid and takes the place of the description, since
   `accessibilityDescribedBy` takes one view.
3. **Checkbox and Switch are the control alone.** What is one of several options keeps its text: Radio, the items of CheckboxGroup
   and SegmentedControl, and a Checkbox drawn as a card.
4. **SegmentedControl and ToggleGroup follow their `Field`** in name, description and disabled state. NSH's group has no invalid
   state, so the name and the message show an error.
5. **What the user fills in is an `Input`:** `TextField` is now `Input`, `DateTimeField` is `DateTimeInput`. `Field` names only the item.
6. **`FieldSet` keeps `legend` and `description` as props:** they always come first and nothing goes between them.

## Turned down

- A `Label` outside of `Field`: NSH has no `htmlFor` or `labelledBy`, so it would name nothing. `Text` draws the same.
- A form component that checks and submits values: that belongs to the app and its data.
