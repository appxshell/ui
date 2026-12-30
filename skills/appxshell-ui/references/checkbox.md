<!-- Generated from docs/reference/checkbox.md by `bun run fix`. Do not edit by hand. -->

# Checkbox

Multi-select boolean controls (`Checkbox`, `CheckboxGroup`) wrapping `nsh/base` `Checkbox` (`xshell-ui`).

## Usage

Let the user agree to something, or choose any number of options from a list, to be sent with the form. Checkboxes can be linked to a parent select-all checkbox with automatic `indeterminate` ("mixed") state. A `Checkbox` is the box alone. Its name is a `FieldLabel` beside it in a horizontal `Field`, which also toggles it, or an `accessibilityLabel` where it stands without a visible name, as in a `ListRow`. A card (`variant="card"`) and the options of a `CheckboxGroup` carry their own text; the group takes the name of its `Field`.

Search terms: check, multi-select, indeterminate, select all, choice card.

## When not to use

| Need                                | Use instead  |
| ----------------------------------- | ------------ |
| Immediate binary system/app setting | `Switch`     |
| Mutually exclusive single selection | `RadioGroup` |

## API

### `CheckboxProps`

| Name                                                                  | Type                                    | Default     | Description                                                                                       |
| --------------------------------------------------------------------- | --------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------- |
| `checked`                                                             | `boolean`                               | `false`     | Controlled checked state.                                                                         |
| `indeterminate`                                                       | `boolean`                               | `false`     | Draws a mixed horizontal dash (`accessibilityState.checked = "mixed"`).                           |
| `onChange`                                                            | `(event: { checked: boolean }) => void` | —           | Runs when toggled.                                                                                |
| `label`                                                               | `string`                                | —           | Name on the card; required with `variant="card"`, and only there.                                 |
| `description`                                                         | `string`                                | —           | Second line on the card.                                                                          |
| `variant`                                                             | `"default" \| "card"`                   | `"default"` | The box alone, or a card with its own text.                                                       |
| `disabled`                                                            | `boolean`                               | `false`     | Inherits `disabled` and `invalid` from `FieldContext`.                                            |
| `accessibilityLabel`, `accessibilityHint`, `accessibilityDescribedBy` | —                                       | —           | Accessibility props.                                                                              |
| `glass`                                                               | `boolean \| "clear"`                    | `false`     | Draws the box as glass, tinted with the main color while checked; with `variant="card"` the card. |
| `class`, `style`, `testID`                                            | —                                       | —           | Styling and test hooks.                                                                           |
| `ref`                                                                 | `BaseCheckboxProps["ref"]`              | —           | Focuses the underlying checkbox (callback ref or signal).                                         |

### `CheckboxGroupProps<T extends string = string>`

| Name                                                                         | Type                              | Default      | Description                                                           |
| ---------------------------------------------------------------------------- | --------------------------------- | ------------ | --------------------------------------------------------------------- |
| `items`                                                                      | `readonly CheckboxGroupItem<T>[]` | required     | Options (`{ value, label, description?, disabled? }`).                |
| `value`                                                                      | `readonly T[]`                    | —            | Controlled selected values.                                           |
| `defaultValue`                                                               | `readonly T[]`                    | `[]`         | Initial values when uncontrolled.                                     |
| `onChange`                                                                   | `(event: { value: T[] }) => void` | —            | Runs when any item or the select-all parent changes.                  |
| `selectAllLabel`                                                             | `string`                          | —            | Renders a parent select-all checkbox synced with enabled items.       |
| `orientation`                                                                | `"vertical" \| "horizontal"`      | `"vertical"` | Layout direction.                                                     |
| `variant`                                                                    | `"default" \| "card"`             | `"default"`  | Visual look for items.                                                |
| `disabled`                                                                   | `boolean`                         | `false`      | Disables all items (`FieldContext` `invalid` flows to each item).     |
| `accessibilityLabel`, `accessibilityDescribedBy`, `class`, `style`, `testID` | —                                 | —            | Accessibility and styling props; label defaults to the `Field` label. |
| `glass`                                                                      | `boolean \| "clear"`              | `false`      | Draws the boxes as glass, or the cards.                               |

## Examples

```tsx
import { Checkbox, CheckboxGroup, Field, FieldLabel } from "xshell-ui";

<Field orientation="horizontal">
  <Checkbox checked={trusted()} onChange={({ checked: v }) => trusted.set(v)} />
  <FieldLabel>Trust local peer</FieldLabel>
</Field>

<CheckboxGroup
  selectAllLabel="Select all protocols"
  value={protocols()}
  onChange={({ value: next }) => protocols.set(next)}
  items={[
    { value: "ssh", label: "SSH" },
    { value: "sftp", label: "SFTP" },
  ]}
/>
```
