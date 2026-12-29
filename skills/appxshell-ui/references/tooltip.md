<!-- Generated from docs/reference/tooltip.md by `bun run fix`. Do not edit by hand. -->

# Tooltip

Read-only hover/keyboard-focus hint bubble (`Tooltip`, `TooltipTrigger`) wrapping `nsh/base` `Tooltip` (`xshell-ui`).

## Usage

Display a brief hint label and optional keyboard shortcut when hovering or keyboard-focusing an icon button or control on desktop.

Search terms: hint, hover label, shortcut hint, tooltip.

## When not to use

| Need                                            | Use instead                             |
| ----------------------------------------------- | --------------------------------------- |
| Interactive controls or multi-paragraph details | `Popover`                               |
| Critical information required on touch screens  | Visible `Text` or `Field` `description` |

## API

### `TooltipProps` & `TooltipTriggerProps`

| Name                                   | Type                    | Default              | Description                                                                                                  |
| -------------------------------------- | ----------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------ |
| `label`                                | `string`                | —                    | Short hint text displayed inside the bubble.                                                                 |
| `shortcut`                             | `string`                | —                    | Optional monospace keyboard shortcut beside the label (e.g. `"⌘C"`).                                         |
| `children`                             | `JSX.Element`           | —                    | Custom bubble content on `Tooltip`, following the signals it reads; the trigger element on `TooltipTrigger`. |
| `content`                              | `JSX.Element`           | —                    | Custom bubble content on `TooltipTrigger` (overrides `label`), following the signals it reads.               |
| `open`, `defaultOpen`, `onOpenChange`  | controlled/uncontrolled | —                    | Optional controlled visibility.                                                                              |
| `placement`, `align`                   | `Placement` / `Align`   | `"top"` / `"center"` | Bubble position relative to trigger.                                                                         |
| `offset`, `delay`                      | `number`                | `6` / native default | Gap in points and hover delay in ms.                                                                         |
| `disabled`, `class`, `style`, `testID` | —                       | —                    | State and styling props.                                                                                     |
| `glass`                                | `boolean \| "clear"`    | `false`              | Draws the tooltip as glass.                                                                                  |

## Examples

```tsx
import { Button, TooltipTrigger } from "xshell-ui";

<TooltipTrigger label="Copy SSH command" shortcut="⌘C">
  <Button label="Copy" onPress={copy} />
</TooltipTrigger>;
```
