<!-- Generated from docs/reference/popover.md by `bun run fix`. Do not edit by hand. -->

# Popover

Anchored non-modal floating panel wrapping `nsh/base` `Popover` (`xshell-ui`).

## Usage

Edit or explore something beside its trigger: a few settings, a filter, the details of a status. The page stays in view and can be used.

- Escape and a press outside close it, and the focus goes back to the trigger.
- It does not take the focus when it opens, because the page stays in use. With a form inside, focus its first field from `onOpen`.
- **With unsaved work,** set `closeOnEscape` and `closeOnPressOutside` to `false` while there is any, and ask in an `AlertDialog` from `onCancel`.

Search terms: flyout, callout, anchored panel, floating card.

## When not to use

| Need                                  | Use instead                  |
| ------------------------------------- | ---------------------------- |
| Short read-only hover/focus hint      | `Tooltip` / `TooltipTrigger` |
| Action command list                   | `Menu`                       |
| A task that needs the whole attention | `Dialog`                     |
| A question before an action           | `AlertDialog`                |

## API

### `PopoverProps`

| Name                                                          | Type                          | Default                 | Description                                                                                                                     |
| ------------------------------------------------------------- | ----------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `trigger`                                                     | `JSX.Element`                 | required                | Element that opens and anchors the popover.                                                                                     |
| `children`                                                    | `JSX.Element`                 | —                       | Panel body content.                                                                                                             |
| `title`, `description`                                        | `string`                      | —                       | Optional header level-2 heading title and subtitle.                                                                             |
| `open`, `defaultOpen`                                         | `boolean \| null` / `boolean` | —                       | Controlled or initial open state.                                                                                               |
| `placement`, `align`                                          | `Placement` / `Align`         | `"bottom"` / `"center"` | Anchor side and alignment.                                                                                                      |
| `offset`, `margin`                                            | `number`                      | `6` / `8`               | Trigger gap and viewport margin.                                                                                                |
| `minWidth`, `maxWidth`                                        | `number`                      | `220` / `340`           | Width bounds in points.                                                                                                         |
| `anchor`                                                      | `ViewRef \| null`             | —                       | Custom anchor node.                                                                                                             |
| `closeOnEscape`, `closeOnPressOutside`                        | `boolean`                     | `true`                  | Dismissal flags.                                                                                                                |
| `onOpenChange`, `onOpen`, `onClose`, `onCancel`, `onPosition` | callbacks                     | —                       | Lifecycle and placement callbacks (`onOpen` may focus a field inside; `onPosition` reports `{ placement, bounds, available }`). |
| `glass`                                                       | `boolean \| "clear"`          | `false`                 | Draws the popover as glass.                                                                                                     |
| `class`, `style`, `testID`                                    | —                             | —                       | Styling and test hooks.                                                                                                         |

## Examples

```tsx
import { Button, Popover, Text } from "xshell-ui";

<Popover title="Tunnel" description="Direct WireGuard · 12 ms" trigger={<Button label="Status" />}>
  <Text role="detail" tone="muted">
    Press Escape to close.
  </Text>
</Popover>;
```
