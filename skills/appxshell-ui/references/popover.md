<!-- Generated from docs/reference/popover.md by `bun run fix`. Do not edit by hand. -->

# Popover

Anchored non-modal floating panel wrapping `nsh/base` `Popover` (`xshell-ui`).

## Usage

Show rich details, diagnostics, or compact settings anchored to a trigger on the theme's popup surface, with Escape/outside-press dismissal.

Search terms: flyout, callout, anchored panel, floating card.

## When not to use

| Need                               | Use instead                  |
| ---------------------------------- | ---------------------------- |
| Short read-only hover/focus hint   | `Tooltip` / `TooltipTrigger` |
| Action command list                | `Menu`                       |
| Blocking task requiring focus trap | `Dialog`                     |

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
