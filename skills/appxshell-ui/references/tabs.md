<!-- Generated from docs/reference/tabs.md by `bun run fix`. Do not edit by hand. -->

# Tabs

Horizontal or vertical tab strip wrapping `nsh/base` `Tabs` and `Tab` (`xshell-ui`).

## Usage

Switch between peer views or sub-pages using the active theme's `controls.tabIndicator` (`line`, `pill`, or `fill`) or an explicit `variant`.

Search terms: tablist, tab bar, navigation tabs, views.

## When not to use

| Need                                              | Use instead        |
| ------------------------------------------------- | ------------------ |
| Compact toolbar option/mode picker                | `SegmentedControl` |
| Vertical sidebar navigation with badges/subtitles | `ListRow`          |

## API

### `TabsProps<T extends string = string>`

| Name                                             | Type                                      | Default        | Description                                                    |
| ------------------------------------------------ | ----------------------------------------- | -------------- | -------------------------------------------------------------- |
| `items`                                          | `readonly TabItem<T>[]`                   | required       | Tab items (`{ value, label, icon?, disabled? }`).              |
| `value`                                          | `T`                                       | required       | Selected tab value.                                            |
| `onChange`                                       | `(event: { value: T }) => void`           | —              | Runs when another tab is selected.                             |
| `variant`                                        | `"default" \| "line" \| "pill" \| "fill"` | `"default"`    | Indicator style (`"default"` follows `controls.tabIndicator`). |
| `orientation`                                    | `"horizontal" \| "vertical"`              | `"horizontal"` | Strip axis.                                                    |
| `fill`                                           | `boolean`                                 | `false`        | Stretches horizontal tabs evenly across available width.       |
| `accessibilityLabel`, `class`, `style`, `testID` | —                                         | —              | Accessibility and styling props.                               |

## Examples

```tsx
import { Tabs } from "xshell-ui";

<Tabs
  value={tab()}
  onChange={({ value: v }) => tab.set(v)}
  items={[
    { value: "overview", label: "Overview" },
    { value: "keys", label: "SSH Keys" },
  ]}
/>;
```
