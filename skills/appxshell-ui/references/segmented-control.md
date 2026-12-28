<!-- Generated from docs/reference/segmented-control.md by `bun run fix`. Do not edit by hand. -->

# SegmentedControl

Single-selection gliding-plate control wrapping `nsh/base` `ToggleGroup` with optional native iOS delegation (`xshell-ui`).

## Usage

Switch between 2–5 compact mutually exclusive modes, views, or filter states inside toolbars and inspectors.

In every theme the chosen segment is a plate sliding in a track. An `Icon` takes the color of its segment's label when `icon` is a function, as in `icon: () => <Icon name="sun" />`, and the `Icon` has no `tone`.

Search terms: segmented bar, mode switcher, pill switcher.

## When not to use

| Need                              | Use instead                |
| --------------------------------- | -------------------------- |
| Top-level page/section navigation | `Tabs`                     |
| Multi-select toolbar toggles      | `ToggleGroup` (`multiple`) |

## API

### `SegmentedControlProps<T extends string = string>`

| Name                                             | Type                            | Default            | Description                                                                                                         |
| ------------------------------------------------ | ------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `items`                                          | `readonly SegmentedItem<T>[]`   | required           | Segments (`{ value, label?, icon?, symbol?, accessibilityLabel?, disabled? }`).                                     |
| `value`                                          | `T`                             | required           | Active segment value.                                                                                               |
| `onChange`                                       | `(event: { value: T }) => void` | —                  | Runs when another segment is chosen.                                                                                |
| `fill`                                           | `boolean`                       | `false`            | Stretches segments evenly across container width.                                                                   |
| `cover`                                          | `number`                        | —                  | How much of what lies behind is covered, `0..1`. Left out, the default of its kind. The chosen segment stays solid. |
| `native`                                         | `boolean`                       | theme/host default | Overrides native iOS `UISegmentedControl` delegation when registered.                                               |
| `disabled`                                       | `boolean`                       | `false`            | Disables all segments.                                                                                              |
| `accessibilityLabel`, `class`, `style`, `testID` | —                               | —                  | Accessibility and styling props.                                                                                    |

## Examples

```tsx
import { SegmentedControl } from "xshell-ui";

<SegmentedControl
  value={mode()}
  onChange={({ value: v }) => mode.set(v)}
  items={[
    { value: "auto", label: "Auto" },
    { value: "fast", label: "Fast" },
    { value: "safe", label: "Safe" },
  ]}
/>;
```
