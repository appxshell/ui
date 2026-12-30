<!-- Generated from docs/reference/tooltip.md by `bun run fix`. Do not edit by hand. -->

# Tooltip

Read-only hover/keyboard-focus hint bubble (`Tooltip`, `TooltipTrigger`) wrapping `nsh/base` `Tooltip` (`xshell-ui`).

## Usage

Name an icon button, or add a few words to a control, while the pointer or the keyboard focus is on it.

- **Plain text of a few words,** with nothing to press in it.
- **It does not show on a touch screen,** so nothing important may be in it alone. An icon button has its `accessibilityLabel` in any case.
- **`shortcut` is only shown.** The app binds the keys itself.
- Why a button is disabled goes in visible text: a disabled button takes no focus.

Search terms: hint, hover label, shortcut hint, tooltip.

## When not to use

| Need                                            | Use instead                          |
| ----------------------------------------------- | ------------------------------------ |
| Interactive controls or multi-paragraph details | `Popover`                            |
| Information needed on touch screens             | Visible `Text` or `FieldDescription` |

## API

### `TooltipProps` & `TooltipTriggerProps`

| Name                                   | Type                    | Default              | Description                                                                                                   |
| -------------------------------------- | ----------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------- |
| `label`                                | `string`                | —                    | Short hint text displayed inside the bubble.                                                                  |
| `shortcut`                             | `string`                | —                    | The keys that do the same, as `nsh/keymap` names them (`"mod+c"`), shown as a [Kbd](kbd.md) beside the label. |
| `children`                             | `JSX.Element`           | —                    | Custom bubble content on `Tooltip`, following the signals it reads; the trigger element on `TooltipTrigger`.  |
| `content`                              | `JSX.Element`           | —                    | Custom bubble content on `TooltipTrigger` (overrides `label`), following the signals it reads.                |
| `open`, `defaultOpen`, `onOpenChange`  | controlled/uncontrolled | —                    | Optional controlled visibility.                                                                               |
| `placement`, `align`                   | `Placement` / `Align`   | `"top"` / `"center"` | Bubble position relative to trigger.                                                                          |
| `offset`, `delay`                      | `number`                | `6` / native default | Gap in points and hover delay in ms.                                                                          |
| `disabled`, `class`, `style`, `testID` | —                       | —                    | State and styling props.                                                                                      |
| `glass`                                | `boolean \| "clear"`    | `false`              | Draws the tooltip as glass.                                                                                   |

## Examples

```tsx
import { Button, TooltipTrigger } from "xshell-ui";

<TooltipTrigger label="Copy SSH command" shortcut="mod+c">
  <Button label="Copy" onPress={copy} />
</TooltipTrigger>;
```
