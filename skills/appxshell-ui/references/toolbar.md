<!-- Generated from docs/reference/toolbar.md by `bun run fix`. Do not edit by hand. -->

# Toolbar

A row of controls that is one stop of the Tab key (`Toolbar`), with groups (`ToolbarGroup`) and lines between them (`ToolbarSeparator`) (`xshell-ui`).

## Usage

Group three or more controls that act on the same thing: formatting over an editor, the tools of a canvas. Tab reaches the toolbar once and the arrow keys move among its items, so a long one does not slow down the way through the page.

A toolbar has no surface of its own. Put it in a `Panel`: with an `edge` it is a bar of the window, without one it floats. Its buttons and toggles are bare without a `variant`, and only a toggle that is on has the main color. A `ToggleGroup` in it draws no track. Give icon-only items an `accessibilityLabel`. Keep the actions used most, and put the others in a `Menu` at the end.

Search and other text fields stay outside: they need the arrow keys for themselves.

Search terms: toolbar, action bar, formatting bar, tools, button group.

## When not to use

| Need                                    | Use instead            |
| --------------------------------------- | ---------------------- |
| One or two buttons                      | `Button` in a row      |
| The surface of a title bar or a sidebar | `Panel` with an `edge` |
| Choosing one of 2–5 views               | `SegmentedControl`     |
| Only toggles, one or several pressed    | `ToggleGroup`          |

## API

### `ToolbarProps`

| Name                       | Type                         | Default        | Description                                                      |
| -------------------------- | ---------------------------- | -------------- | ---------------------------------------------------------------- |
| `accessibilityLabel`       | `string`                     | required       | What the controls are for: "Formatting".                         |
| `orientation`              | `"horizontal" \| "vertical"` | `"horizontal"` | The direction its items run in.                                  |
| `disabled`                 | `boolean`                    | `false`        | Disables every item.                                             |
| `children`                 | `JSX.Element`                | —              | Buttons, toggles, links, and the triggers of menus and popovers. |
| `class`, `style`, `testID` | —                            | —              | Styling and test hooks.                                          |

### `ToolbarGroupProps`

| Name                       | Type          | Default | Description                                        |
| -------------------------- | ------------- | ------- | -------------------------------------------------- |
| `accessibilityLabel`       | `string`      | —       | What its items have in common: "History".          |
| `disabled`                 | `boolean`     | `false` | Disables every item of the group.                  |
| `children`                 | `JSX.Element` | —       | The items, closer to one another than to the rest. |
| `class`, `style`, `testID` | —             | —       | Styling and test hooks.                            |

### `ToolbarSeparatorProps`

| Name                       | Type | Default | Description             |
| -------------------------- | ---- | ------- | ----------------------- |
| `class`, `style`, `testID` | —    | —       | Styling and test hooks. |

## Examples

```tsx
import { Icon, IconButton, Panel, Toggle, Toolbar, ToolbarGroup, ToolbarSeparator } from "xshell-ui";

<Panel>
  <Toolbar accessibilityLabel="Editor">
    <ToolbarGroup accessibilityLabel="Insert">
      <IconButton accessibilityLabel="Add" icon={<Icon name="plus" size={14} />} onPress={add} />
      <IconButton accessibilityLabel="Find" icon={<Icon name="search" size={14} />} onPress={find} />
    </ToolbarGroup>
    <ToolbarSeparator />
    <Toggle label="Wrap" pressed={wrap()} onChange={({ pressed }) => wrap.set(pressed)} />
  </Toolbar>
</Panel>;
```
