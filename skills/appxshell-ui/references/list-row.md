<!-- Generated from docs/reference/list-row.md by `bun run fix`. Do not edit by hand. -->

# ListRow

Selectable and pressable list/sidebar row wrapping `nsh/base` `Button` (`xshell-ui`).

## Usage

Build navigation sidebars, settings lists, and selectable item collections. Selection visuals automatically follow `controls.listSelectedMark` (`tint`, `bar`, or `capsule`).

Search terms: list item, sidebar item, settings row, cell, menu row.

## When not to use

| Need                       | Use instead              |
| -------------------------- | ------------------------ |
| Standalone action button   | `Button`                 |
| Floating command menu item | `MenuItem` inside `Menu` |

## API

### `ListRowProps`

| Name                                                                                        | Type                     | Default  | Description                                                                                                                                             |
| ------------------------------------------------------------------------------------------- | ------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`                                                                                     | `string`                 | required | Primary row title.                                                                                                                                      |
| `subtitle`                                                                                  | `string`                 | —        | Optional secondary line below the title.                                                                                                                |
| `leading`                                                                                   | `JSX.Element`            | —        | Leading icon or avatar slot.                                                                                                                            |
| `trailing`                                                                                  | `JSX.Element`            | —        | Trailing value, status, or `Badge`.                                                                                                                     |
| `accessory`                                                                                 | `JSX.Element`            | —        | End-edge affordance (e.g. chevron icon).                                                                                                                |
| `selected`                                                                                  | `boolean`                | `false`  | Marks the active/current item (`accessibilityState.selected`).                                                                                          |
| `disabled`                                                                                  | `boolean`                | `false`  | Disables presses and dims to 50%.                                                                                                                       |
| `onPress`                                                                                   | `() => void`             | —        | Runs when pressed.                                                                                                                                      |
| `dragValue`, `dragPreview`, `canDrop`, `onDragEnter`, `onDragOver`, `onDragLeave`, `onDrop` | `ViewProps`              | —        | Opt-in in-app drag-and-drop for list reordering and group drops (zero extra wrapper when omitted; `data-dragging:` dims, `data-drag-over:` highlights). |
| `accessibilityLabel`, `class`, `style`, `testID`                                            | —                        | —        | Accessibility and styling props.                                                                                                                        |
| `ref`                                                                                       | `BaseButtonProps["ref"]` | —        | Focuses the underlying `nsh/base` button (callback ref or signal).                                                                                      |

Other `nsh/base` `Button` props pass through before `ListRow`'s own props; the row's selection, disabled, drag, and press behavior still win.

## Examples

```tsx
import { Badge, Icon, ListRow } from "xshell-ui";

<ListRow
  title="Inbox"
  subtitle="3 unread"
  leading={<Icon name="prompt" size={14} tone="accent" />}
  trailing={<Badge tone="accent" label="3" />}
  selected={active() === "inbox"}
  onPress={() => active.set("inbox")}
/>;
```
