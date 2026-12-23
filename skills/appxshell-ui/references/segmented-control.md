<!-- Generated from docs/reference/segmented-control.md by `bun run fix`. Do not edit by hand. -->

# SegmentedControl

Single-selection gliding-plate control wrapping `nsh/base` `ToggleGroup` with optional native iOS delegation (`xshell-ui`).

## Usage

Switch between 2–5 compact mutually exclusive modes, views, or filter states inside toolbars and inspectors.

Search terms: segmented bar, mode switcher, pill switcher.

## When not to use

| Need                              | Use instead                |
| --------------------------------- | -------------------------- |
| Top-level page/section navigation | `Tabs`                     |
| Multi-select toolbar toggles      | `ToggleGroup` (`multiple`) |

## API

### `SegmentedControlProps<T extends string = string>`

| Name                                             | Type                            | Default            | Description                                                                     |
| ------------------------------------------------ | ------------------------------- | ------------------ | ------------------------------------------------------------------------------- |
| `items`                                          | `readonly SegmentedItem<T>[]`   | required           | Segments (`{ value, label?, icon?, symbol?, accessibilityLabel?, disabled? }`). |
| `value`                                          | `T`                             | required           | Active segment value.                                                           |
| `onChange`                                       | `(event: { value: T }) => void` | —                  | Runs when another segment is chosen.                                            |
| `fill`                                           | `boolean`                       | `false`            | Stretches segments evenly across container width.                               |
| `native`                                         | `boolean`                       | theme/host default | Overrides native iOS `UISegmentedControl` delegation when registered.           |
| `disabled`                                       | `boolean`                       | `false`            | Disables all segments.                                                          |
| `accessibilityLabel`, `class`, `style`, `testID` | —                               | —                  | Accessibility and styling props.                                                |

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
