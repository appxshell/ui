<!-- Generated from docs/reference/menu.md by `bun run fix`. Do not edit by hand. -->

# Menu

Command menus (`Menu`, `ContextMenu`, `MenuItem`, `MenuLabel`, `MenuSeparator`, `Submenu`) wrapping `nsh/base` menus (`xshell-ui`).

## Usage

Offer actions and settings from a button (`Menu`), or from a secondary click or a long press on an area (`ContextMenu`).

- **An item is an action.** Choosing it closes the menu.
- **An item with `checked` is a setting,** or one of several with `role="menuitemradio"`. The menu stays open, so several can be set in one go. Use `closeOnSelect` where the choice ends the task, such as moving an item elsewhere.
- **`header` is the title of the whole menu** and stays in view; a `MenuLabel` names some of its items and scrolls with them. A title helps most where a phone's sheet covers the trigger.
- **`shortcut` is only shown.** The app binds the keys itself.
- **Nothing is only in a `ContextMenu`:** give each of its actions a visible way too.
- A `Dialog` opened by an item stands outside the menu.

Search terms: dropdown menu, context menu, right-click menu, submenu, action menu.

## When not to use

| Need                                  | Use instead                           |
| ------------------------------------- | ------------------------------------- |
| Choosing a form field value           | `Select`                              |
| Asking before a destructive item runs | `AlertDialog`, opened from `onSelect` |
| Rich non-list details or mini forms   | `Popover`                             |

## API

### `MenuProps` & `ContextMenuProps`

| Name                                                          | Type                            | Default                | Description                                                                                                                            |
| ------------------------------------------------------------- | ------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `trigger`                                                     | `JSX.Element`                   | required               | Element opening the menu (press for `Menu`, secondary click / long press for `ContextMenu`).                                           |
| `children`                                                    | `JSX.Element`                   | —                      | `MenuItem`, `MenuLabel`, `MenuSeparator`, `Submenu`; items made from a signal follow it while the menu is open.                        |
| `header`                                                      | `JSX.Element`                   | —                      | Above the items, and stays there while they scroll. A string is drawn as the title. It holds no controls: the keys stay with the rows. |
| `open`, `defaultOpen`                                         | `boolean \| null` / `boolean`   | —                      | Controlled or initial open state (`defaultOpen` on `Menu`).                                                                            |
| `presentation`                                                | `BaseMenuProps["presentation"]` | `"auto"`               | Popup on desktop or sheet on phone.                                                                                                    |
| `placement`, `align`                                          | `Placement` / `Align`           | `"bottom"` / `"start"` | Anchor side and alignment (`Menu`).                                                                                                    |
| `offset`, `margin`                                            | `number`                        | `4` / `8`              | Gap from trigger and viewport margin.                                                                                                  |
| `minWidth`                                                    | `number`                        | `180`                  | Minimum popup width in points.                                                                                                         |
| `onOpenChange`, `onOpen`, `onClose`, `onCancel`, `onPosition` | callbacks                       | —                      | Lifecycle and placement callbacks (`onPosition` reports `{ placement, bounds, available }`).                                           |
| `glass`                                                       | `boolean \| "clear"`            | `false`                | Draws the menu as glass.                                                                                                               |
| `class`, `style`, `testID`                                    | —                               | —                      | Popup styling and test hooks.                                                                                                          |

### `MenuItemProps`

| Name                                             | Type                        | Default                             | Description                                                       |
| ------------------------------------------------ | --------------------------- | ----------------------------------- | ----------------------------------------------------------------- |
| `label`                                          | `string`                    | required                            | Command label.                                                    |
| `icon`                                           | `JSX.Element`               | —                                   | Optional leading icon.                                            |
| `shortcut`                                       | `string`                    | —                                   | The keys that do the same, as `nsh/keymap` names them: `"mod+k"`. |
| `onSelect`                                       | `() => void`                | —                                   | Runs when chosen.                                                 |
| `checked`                                        | `boolean`                   | —                                   | Shows selection mark (check or pill per theme).                   |
| `role`                                           | `BaseMenuItemProps["role"]` | —                                   | Set `"menuitemradio"` for mutually exclusive options.             |
| `destructive`, `disabled`                        | `boolean`                   | `false`                             | Destructive styling and disabled state.                           |
| `closeOnSelect`                                  | `boolean`                   | `false` with `checked`, else `true` | Choosing it closes the menu.                                      |
| `accessibilityLabel`, `class`, `style`, `testID` | —                           | —                                   | Accessibility and styling props.                                  |

### `MenuLabelProps`, `MenuSeparatorProps`, `SubmenuProps`

- `MenuLabel`: `label`, `class`, `style`, `testID`
- `MenuSeparator`: `class`, `style`, `testID`
- `Submenu`: `label`, `icon`, `children`, `open`, `disabled`, `offset` (`4`), `onOpenChange`, `class`, `style`, `testID`

## Examples

```tsx
import { Button, Menu, MenuItem, MenuLabel, MenuSeparator } from "xshell-ui";

<Menu header="tokyo-relay" trigger={<Button label="Actions" />}>
  <MenuLabel label="Session" />
  <MenuItem label="New terminal" shortcut="mod+t" onSelect={openTerminal} />
  <MenuSeparator />
  <MenuItem label="Disconnect" destructive onSelect={disconnect} />
</Menu>;
```
