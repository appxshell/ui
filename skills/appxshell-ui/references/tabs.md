<!-- Generated from docs/reference/tabs.md by `bun run fix`. Do not edit by hand. -->

# Tabs

A list of tabs and the panel each one shows (`Tabs`, `TabsList`, `TabsTab`, `TabsPanel`), wrapping `nsh/base` `Tabs` and `Tab` (`xshell-ui`).

## Usage

Switch between peer views or sub-pages. The active theme's `controls.tabIndicator` decides the look: a line under the label (Shell UI, WinUI), a plate sliding in a track (Apple) or a tonal fill (Material).

```text
Tabs
├── TabsList
│   ├── TabsTab
│   └── TabsTab
├── TabsPanel
└── TabsPanel
```

`Tabs` holds the selected value. A `TabsPanel` shows while the tab with the same `value` is selected, takes its accessible name from that tab, and is unmounted otherwise: keep state that must outlive a switch above `Tabs`. Anything may stand between the list and the panels, such as a row with the list and a menu.

Search terms: tablist, tabpanel, tab bar, navigation tabs, views.

## When not to use

| Need                                              | Use instead        |
| ------------------------------------------------- | ------------------ |
| Picking one of a few options or modes             | `SegmentedControl` |
| Vertical sidebar navigation with badges/subtitles | `ListRow`          |

## API

### `TabsProps<T extends string = string>`

| Name                       | Type                            | Default        | Description                                                             |
| -------------------------- | ------------------------------- | -------------- | ----------------------------------------------------------------------- |
| `value`                    | `T`                             | required       | The `value` of the selected tab.                                        |
| `onChange`                 | `(event: { value: T }) => void` | —              | Runs when the user selects another tab.                                 |
| `orientation`              | `"horizontal" \| "vertical"`    | `"horizontal"` | List above its panel, or beside it.                                     |
| `children`                 | —                               | —              | One `TabsList`, a `TabsPanel` for each tab, and any layout around them. |
| `class`, `style`, `testID` | —                               | —              | Styling and test hooks.                                                 |

### `TabsListProps`

| Name                       | Type                 | Default | Description                                                                       |
| -------------------------- | -------------------- | ------- | --------------------------------------------------------------------------------- |
| `fill`                     | `boolean`            | `false` | Stretches horizontal tabs evenly across available width.                          |
| `accessibilityLabel`       | `string`             | —       | What screen readers call the list.                                                |
| `children`                 | —                    | —       | The `TabsTab`s.                                                                   |
| `glass`                    | `boolean \| "clear"` | `false` | Draws the list as glass. A theme whose indicator is a line draws a plate instead. |
| `class`, `style`, `testID` | —                    | —       | Styling and test hooks.                                                           |

### `TabsTabProps`

| Name                       | Type          | Default  | Description                                                        |
| -------------------------- | ------------- | -------- | ------------------------------------------------------------------ |
| `value`                    | `string`      | required | Names the tab and pairs it with the `TabsPanel` of the same value. |
| `label`                    | `string`      | required | Visible label.                                                     |
| `icon`                     | `JSX.Element` | —        | Leading icon.                                                      |
| `disabled`                 | `boolean`     | `false`  | The tab cannot be selected.                                        |
| `class`, `style`, `testID` | —             | —        | Styling and test hooks.                                            |

### `TabsPanelProps`

| Name                       | Type     | Default  | Description                                          |
| -------------------------- | -------- | -------- | ---------------------------------------------------- |
| `value`                    | `string` | required | The `value` of the tab that shows this panel.        |
| `children`                 | —        | —        | The content, mounted only while the tab is selected. |
| `class`, `style`, `testID` | —        | —        | Styling and test hooks.                              |

## Examples

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "xshell-ui";

<Tabs value={tab()} onChange={({ value }) => tab.set(value)}>
  <TabsList accessibilityLabel="Server">
    <TabsTab value="overview" label="Overview" />
    <TabsTab value="keys" label="SSH Keys" />
  </TabsList>
  <TabsPanel value="overview">
    <Overview />
  </TabsPanel>
  <TabsPanel value="keys">
    <Keys />
  </TabsPanel>
</Tabs>;
```
