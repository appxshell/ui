<!-- Generated from docs/reference/combobox.md by `bun run fix`. Do not edit by hand. -->

# Combobox

A field the user types in to find one or several options of a list (`Combobox`) (`xshell-ui`).

## Usage

Let the user choose from a list they know by name and would not scroll through: a country, a person, a repository. Typing narrows it, by `label` and `keywords`. The value is always one of the options, or none.

For several values set `multiple`: they show as chips in the field, each with a button that removes it, and the list stays open while the user chooses. The chips wrap onto more lines, and one longer than the field is cut short.

To search on a server, turn `filterable` off, search in `onQueryChange`, and set `items` and `loading`. In a `Field` it takes its name, description and error from there.

Search terms: combobox, autocomplete, typeahead, searchable select, multi-select, tags input, token field, chips.

## When not to use

| Need                            | Use instead                        |
| ------------------------------- | ---------------------------------- |
| A short list, chosen by reading | `Select`                           |
| 2–5 options that all fit        | `RadioGroup` or `SegmentedControl` |
| Any text, not only an option    | `Input`                            |
| Finding an action to run        | `Command`                          |

## API

### `ComboboxProps<T extends string = string>`

| Name                                             | Type                                                                         | Default                  | Description                                                                                                                              |
| ------------------------------------------------ | ---------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `items`                                          | `readonly SelectOption<T>[]`                                                 | required                 | The options (`{ value, label, keywords?, disabled?, group? }`), as in `Select`.                                                          |
| `multiple`                                       | `boolean`                                                                    | `false`                  | Several values, shown as chips.                                                                                                          |
| `value`                                          | `T \| null`, or `readonly T[]` with `multiple`                               | —                        | What is chosen, when the app keeps it.                                                                                                   |
| `defaultValue`                                   | `T \| null`, or `readonly T[]` with `multiple`                               | —                        | What is chosen at first.                                                                                                                 |
| `onChange`                                       | `(event: { value: T \| null }) => void`, or `{ value: T[] }` with `multiple` | —                        | The choice changed.                                                                                                                      |
| `query`                                          | `string`                                                                     | —                        | What is typed, when the app keeps it.                                                                                                    |
| `onQueryChange`                                  | `(event: { query: string }) => void`                                         | —                        | The user typed.                                                                                                                          |
| `filterable`                                     | `boolean`                                                                    | `true`                   | Off, every item shows whatever is typed: the app searches and sets `items`.                                                              |
| `loading`                                        | `boolean`                                                                    | `false`                  | The app is searching.                                                                                                                    |
| `header`                                         | `JSX.Element`                                                                | —                        | Above the options, and stays there while they scroll. A string is drawn as the title. It holds no controls: the keys stay with the rows. |
| `placeholder`                                    | `string`                                                                     | localised `"Search…"`    | Shown while nothing is typed or chosen.                                                                                                  |
| `emptyText`                                      | `string`                                                                     | localised `"No matches"` | Shown while nothing matches.                                                                                                             |
| `leading`                                        | `JSX.Element`                                                                | —                        | Before the text: an icon.                                                                                                                |
| `cleanable`                                      | `boolean`                                                                    | `false`                  | A button that clears the choice.                                                                                                         |
| `invalid`, `disabled`                            | `boolean`                                                                    | `false`                  | Inherits from `FieldContext`.                                                                                                            |
| `glass`                                          | `boolean \| "clear"`                                                         | `false`                  | Draws the field and its list as glass; under a `"clear"` field the list is not clear.                                                    |
| `ref`                                            | `ComboboxRef`                                                                | —                        | Focuses the field.                                                                                                                       |
| `accessibilityLabel`, `accessibilityDescribedBy` | —                                                                            | field label              | What a screen reader says.                                                                                                               |
| `class`, `style`, `testID`                       | —                                                                            | —                        | Styling and test hooks. The input takes `<testID>-input`.                                                                                |

## Examples

```tsx
import { Combobox, Field, FieldLabel } from "xshell-ui";

<Field>
  <FieldLabel>Reviewers</FieldLabel>
  <Combobox
    multiple
    items={people()}
    value={reviewers()}
    onChange={({ value }) => reviewers.set(value)}
    placeholder="Find a person"
  />
</Field>;

<Combobox
  accessibilityLabel="Repository"
  filterable={false}
  loading={searching()}
  items={results()}
  onQueryChange={({ query }) => search(query)}
  onChange={({ value }) => open(value)}
/>;
```
