<!-- Generated from docs/reference/radio.md by `bun run fix`. Do not edit by hand. -->

# Radio

Mutually exclusive single-choice controls (`RadioGroup`, `Radio`) wrapping `nsh/base` `RadioGroup` and `Radio` (`xshell-ui`).

## Usage

Let users pick exactly one option from a short visible list, either as standard radio rings or bordered `card` options, with `FieldContext` invalid/disabled inheritance.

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
| `orientation`                                                                            | `"vertical" \| "horizontal"`    | `"vertical"` | Layout direction.                                                  |
| `disabled`, `invalid`                                                                    | `boolean`                       | `false`      | Inherits from `FieldContext`; reported in `accessibilityState`.    |
| `accessibilityLabel`, `accessibilityDescribedBy`, `class`, `style`, `testID`, `children` | —                               | —            | Accessibility, styling, and manual `<Radio>` children.             |

### `RadioProps`

| Name                             | Type                  | Default   | Description                                             |
| -------------------------------- | --------------------- | --------- | ------------------------------------------------------- |
| `value`, `label`                 | `string`              | required  | Option value and visible label.                         |
| `description`                    | `string`              | —         | Optional secondary copy (useful with `variant="card"`). |
| `checked`, `disabled`, `invalid` | `boolean`             | inherited | Overrides when used standalone or per option.           |
| `variant`                        | `"default" \| "card"` | inherited | Overrides group variant.                                |
| `class`, `style`, `testID`       | —                     | —         | Styling and test hooks.                                 |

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
