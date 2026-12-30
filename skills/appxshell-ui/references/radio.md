<!-- Generated from docs/reference/radio.md by `bun run fix`. Do not edit by hand. -->

# Radio

Mutually exclusive single-choice controls (`RadioGroup`, `Radio`) wrapping `nsh/base` `RadioGroup` and `Radio` (`xshell-ui`).

## Usage

Let the user choose one option from a short list, where seeing them all helps to decide. Choose the likely one beforehand if there is one. Options are drawn as standard radio rings or bordered `card` options, with `FieldContext` invalid/disabled inheritance. `RadioGroup` takes the `Field` label as its accessible name when none is set; a standalone `Radio` is named by its own label and reports presses through `onChange`.

Search terms: radio group, single choice, option cards.

## When not to use

| Need                        | Use instead        |
| --------------------------- | ------------------ |
| Selecting multiple options  | `CheckboxGroup`    |
| Long list of > 5 options    | `Select`           |
| Compact toolbar mode switch | `SegmentedControl` |

## API

### `RadioGroupProps<T extends string = string>`

| Name                                                                                     | Type                            | Default      | Description                                                        |
| ---------------------------------------------------------------------------------------- | ------------------------------- | ------------ | ------------------------------------------------------------------ |
| `value`                                                                                  | `T`                             | —            | Controlled selected value.                                         |
| `onChange`                                                                               | `(event: { value: T }) => void` | —            | Runs when selection changes.                                       |
| `items`                                                                                  | `readonly RadioItemOption<T>[]` | —            | Shorthand item list (`{ value, label, description?, disabled? }`). |
| `variant`                                                                                | `"default" \| "card"`           | `"default"`  | Standard ring or choice card look.                                 |
| `accessibilityLabel`                                                                     | `string`                        | field label  | Accessible name; defaults to the enclosing `Field` label.          |
| `orientation`                                                                            | `"vertical" \| "horizontal"`    | `"vertical"` | Layout direction.                                                  |
| `disabled`, `invalid`                                                                    | `boolean`                       | `false`      | Inherits from `FieldContext`; reported in `accessibilityState`.    |
| `accessibilityLabel`, `accessibilityDescribedBy`, `class`, `style`, `testID`, `children` | —                               | —            | Accessibility, styling, and manual `<Radio>` children.             |
| `glass`                                                                                  | `boolean \| "clear"`            | `false`      | Draws the rings as glass, or the cards.                            |

### `RadioProps`

| Name                             | Type                                    | Default   | Description                                                                           |
| -------------------------------- | --------------------------------------- | --------- | ------------------------------------------------------------------------------------- |
| `value`, `label`                 | `string`                                | required  | Option value and visible label.                                                       |
| `description`                    | `string`                                | —         | Optional secondary copy (useful with `variant="card"`).                               |
| `checked`, `disabled`, `invalid` | `boolean`                               | inherited | Overrides when used standalone or per option.                                         |
| `onChange`                       | `(event: { checked: boolean }) => void` | —         | Standalone press callback; ignored inside a `RadioGroup` (the group handles it).      |
| `variant`                        | `"default" \| "card"`                   | inherited | Overrides group variant.                                                              |
| `glass`                          | `boolean \| "clear"`                    | `false`   | Draws the ring as glass; with `variant="card"` the card. Overrides that of the group. |
| `class`, `style`, `testID`       | —                                       | —         | Styling and test hooks.                                                               |
| `ref`                            | `BaseRadioProps["ref"]`                 | —         | Focuses the standalone radio (callback ref or signal).                                |

## Examples

```tsx
import { RadioGroup } from "xshell-ui";

<RadioGroup
  variant="card"
  value={mode()}
  onChange={({ value: v }) => mode.set(v)}
  items={[
    { value: "direct", label: "Direct P2P", description: "Lowest latency over WireGuard" },
    { value: "relay", label: "Encrypted Relay", description: "Traverses strict NAT" },
  ]}
/>;
```
