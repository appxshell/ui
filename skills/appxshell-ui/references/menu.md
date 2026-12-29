<!-- Generated from docs/reference/menu.md by `bun run fix`. Do not edit by hand. -->

# Menu

Command menus (`Menu`, `ContextMenu`, `MenuItem`, `MenuLabel`, `MenuSeparator`, `Submenu`) wrapping `nsh/base` menus (`xshell-ui`).

## Usage

Present anchored dropdown command menus or right-click/long-press context menus with keyboard navigation, shortcuts, checkable/radio items, submenus, and the theme's popup surface.

Search terms: dropdown menu, context menu, right-click menu, submenu, action menu.

## When not to use

| Need                                | Use instead |
| ----------------------------------- | ----------- |
| Choosing a form field value         | `Select`    |
| Rich non-list details or mini forms | `Popover`   |

## API

### `MenuProps` & `ContextMenuProps`

| Name                                                          | Type                            | Default                | Description                                                                                                     |
| ------------------------------------------------------------- | ------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| `trigger`                                                     | `JSX.Element`                   | required               | Element opening the menu (press for `Menu`, secondary click / long press for `ContextMenu`).                    |
| `children`                                                    | `JSX.Element`                   | —                      | `MenuItem`, `MenuLabel`, `MenuSeparator`, `Submenu`; items made from a signal follow it while the menu is open. |
| `open`, `defaultOpen`                                         | `boolean \| null` / `boolean`   | —                      | Controlled or initial open state (`defaultOpen` on `Menu`).                                                     |
| `presentation`                                                | `BaseMenuProps["presentation"]` | `"auto"`               | Popup on desktop or sheet on phone.                                                                             |
| `placement`, `align`                                          | `Placement` / `Align`           | `"bottom"` / `"start"` | Anchor side and alignment (`Menu`).                                                                             |
| `offset`, `margin`                                            | `number`                        | `4` / `8`              | Gap from trigger and viewport margin.                                                                           |
| `minWidth`                                                    | `number`                        | `180`                  | Minimum popup width in points.                                                                                  |
| `onOpenChange`, `onOpen`, `onClose`, `onCancel`, `onPosition` | callbacks                       | —                      | Lifecycle and placement callbacks (`onPosition` reports `{ placement, bounds, available }`).                    |
| `glass`                                                       | `boolean \| "clear"`            | `false`                | Draws the menu as glass.                                                                                        |
| `class`, `style`, `testID`                                    | —                               | —                      | Popup styling and test hooks.                                                                                   |

### `MenuItemProps`

| Name                                             | Type                        | Default                    | Description                                           |
| ------------------------------------------------ | --------------------------- | -------------------------- | ----------------------------------------------------- |
| `label`                                          | `string`                    | required                   | Command label.                                        |
| `icon`                                           | `JSX.Element`               | —                          | Optional leading icon.                                |
| `shortcut`                                       | `string`                    | —                          | Trailing shortcut text (e.g. `"⌘K"`).                 |
| `onSelect`                                       | `() => void`                | —                          | Runs when chosen.                                     |
| `checked`                                        | `boolean`                   | —                          | Shows selection mark (check or pill per theme).       |
| `role`                                           | `BaseMenuItemProps["role"]` | —                          | Set `"menuitemradio"` for mutually exclusive options. |
| `destructive`, `disabled`, `closeOnSelect`       | `boolean`                   | `false` / `false` / `true` | Destructive styling, disabled state, close behavior.  |
| `accessibilityLabel`, `class`, `style`, `testID` | —                           | —                          | Accessibility and styling props.                      |

### `MenuLabelProps`, `MenuSeparatorProps`, `SubmenuProps`

- `MenuLabel`: `label`, `class`, `style`, `testID`
- `MenuSeparator`: `class`, `style`, `testID`
- `Submenu`: `label`, `icon`, `children`, `open`, `disabled`, `offset` (`4`), `onOpenChange`, `class`, `style`, `testID`

## Examples

```tsx
import { Button, Menu, MenuItem, MenuLabel, MenuSeparator } from "xshell-ui";

<Menu trigger={<Button label="Actions" />}>
  <MenuLabel label="Session" />
  <MenuItem label="New terminal" shortcut="⌘T" onSelect={openTerminal} />
  <MenuSeparator />
  <MenuItem label="Disconnect" destructive onSelect={disconnect} />
</Menu>;
```
