<!-- Generated from docs/reference/dialog.md by `bun run fix`. Do not edit by hand. -->

# Dialog

Centered modal overlay wrapping `nsh/base` `Dialog` (`xshell-ui`).

## Usage

Present focused modal tasks (`role="dialog"`) or urgent/destructive confirmations (`role="alertdialog"`) with backdrop scrim, focus trapping, and Escape dismissal.

Search terms: modal, alert dialog, confirmation, popup dialog.

## When not to use

| Need                                   | Use instead |
| -------------------------------------- | ----------- |
| Edge-docked inspector or bottom drawer | `Sheet`     |
| Non-modal panel anchored to a trigger  | `Popover`   |
| Transient status message               | `Toast`     |

## API

### `DialogProps`

| Name                       | Type                                                             | Default                  | Description                                                                            |
| -------------------------- | ---------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------- |
| `open`                     | `boolean`                                                        | required                 | Controlled open state.                                                                 |
| `onOpenChange`             | `(event: { open: boolean; reason: DialogChangeReason }) => void` | —                        | Called on Escape, scrim press, or close button press.                                  |
| `title`                    | `string`                                                         | required                 | Visible level-2 heading and accessible dialog name.                                    |
| `description`              | `string`                                                         | —                        | Supporting explanation below the title.                                                |
| `children`                 | `JSX.Element`                                                    | —                        | Modal body content.                                                                    |
| `footer`                   | `JSX.Element`                                                    | —                        | Action buttons rendered in the trailing footer row.                                    |
| `role`                     | `"dialog" \| "alertdialog"`                                      | `"dialog"`               | `alertdialog` hides the close button and disables backdrop-press dismissal by default. |
| `closeButton`              | `boolean`                                                        | `role !== "alertdialog"` | Shows top-right close `IconButton`.                                                    |
| `closeOnEscape`            | `boolean`                                                        | `true`                   | Allows Escape dismissal.                                                               |
| `closeOnBackdropPress`     | `boolean`                                                        | `role !== "alertdialog"` | Allows dismissing by pressing the scrim.                                               |
| `glass`                    | `boolean \| "clear"`                                             | `false`                  | Draws the dialog as glass.                                                             |
| `class`, `style`, `testID` | —                                                                | —                        | Styling and test hooks (`<testID>-panel`, `<testID>-close`).                           |

## Examples

```tsx
import { Button, Dialog } from "xshell-ui";

<Dialog
  role="alertdialog"
  open={open()}
  onOpenChange={({ open: next }) => open.set(next)}
  title="Revoke credentials?"
  description="Active sessions on this device will close immediately."
  footer={
    <>
      <Button label="Keep" onPress={() => open.set(false)} />
      <Button variant="destructive" label="Revoke" onPress={confirmRevoke} />
    </>
  }
/>;
```
