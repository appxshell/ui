<!-- Generated from docs/reference/select.md by `bun run fix`. Do not edit by hand. -->

# Select

Popup listbox selector wrapping `nsh/base` `Select` (`xshell-ui`).

## Usage

Let the user choose one option from a list that is too long, or not important enough, to stay in view. It has optional search filtering (by `label` and `keywords`), option groups, leading icon, clearable reset, and automatic `FieldContext` wiring. Inside a `Field`, the field label names an unlabeled trigger and pressing it focuses the trigger without opening the popup. On desktop, the dropdown grows to fit its widest item without truncating.

Search terms: dropdown, picker, listbox, select.

## When not to use

| Need                                             | Use instead                        |
| ------------------------------------------------ | ---------------------------------- |
| Running action commands                          | `Menu`                             |
| Finding an option by typing, or choosing several | `Combobox`                         |
| Always-visible 2–4 option choice                 | `RadioGroup` or `SegmentedControl` |

## API

### `SelectProps<T extends string = string>`

| Name                                                                         | Type                                    | Default                  | Description                                                                                                                                                   |
| ---------------------------------------------------------------------------- | --------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`                                                                      | `readonly SelectOption<T>[]`            | required                 | Options (`{ value, label, keywords?, disabled?, group? }`).                                                                                                   |
| `value`                                                                      | `T \| null`                             | —                        | Controlled selected value.                                                                                                                                    |
| `defaultValue`                                                               | `T \| null`                             | `null`                   | Initial value when uncontrolled.                                                                                                                              |
| `onChange`                                                                   | `(event: { value: T \| null }) => void` | —                        | Runs when selection changes or clears.                                                                                                                        |
| `onPosition`                                                                 | `BaseSelectProps["onPosition"]`         | —                        | Fires when the desktop dropdown popup is placed.                                                                                                              |
| `placeholder`                                                                | `string`                                | localised `"Select…"`    | Shown when no option is selected.                                                                                                                             |
| `searchable`                                                                 | `boolean`                               | `false`                  | Enables filter input inside the popup.                                                                                                                        |
| `searchPlaceholder`                                                          | `string`                                | localised `"Search…"`    | Placeholder for the filter input.                                                                                                                             |
| `header`                                                                     | `JSX.Element`                           | —                        | Above the search field and the options, and stays there while they scroll. A string is drawn as the title. It holds no controls: the keys stay with the rows. |
| `emptyText`                                                                  | `string`                                | localised `"No matches"` | Empty/no-match state text.                                                                                                                                    |
| `leading`                                                                    | `JSX.Element`                           | —                        | Leading icon/badge inside the trigger.                                                                                                                        |
| `cleanable`                                                                  | `boolean`                               | `false`                  | Shows a clear button (localised accessibility label `"Clear selection"`) when an option is selected.                                                          |
| `invalid`, `disabled`                                                        | `boolean`                               | `false`                  | Inherits from `FieldContext`.                                                                                                                                 |
| `accessibilityLabel`, `accessibilityDescribedBy`, `class`, `style`, `testID` | —                                       | field label              | Accessibility (name defaults to `Field` label) and styling props.                                                                                             |
| `ref`                                                                        | `BaseSelectProps["ref"]`                | —                        | Focuses the select trigger (callback ref or signal).                                                                                                          |
| `glass`                                                                      | `boolean \| "clear"`                    | `false`                  | Draws the field and its list as glass; under a `"clear"` field the list is not clear. An error keeps its red edge.                                            |

## Examples

```tsx
import { Select } from "xshell-ui";

<Select
  searchable
  cleanable
  value={region()}
  onChange={({ value: v }) => region.set(v)}
  items={[
    { value: "tokyo", label: "Tokyo", group: "Asia-Pacific" },
    { value: "frankfurt", label: "Frankfurt", group: "Europe" },
  ]}
/>;
```
