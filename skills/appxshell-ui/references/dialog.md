<!-- Generated from docs/reference/dialog.md by `bun run fix`. Do not edit by hand. -->

# Dialog

A focused task over the page, wrapping `nsh/base` `Dialog` (`xshell-ui`). A question that needs an answer before an action is an [`AlertDialog`](alert-dialog.md).

## Usage

Open a focused task over the page: share a link, edit a record, collect a few details. The user may leave at any time, with Escape, a press outside or the close button.

- **Name the task in `title`.** It is the dialog's name for screen readers. The first control inside takes the focus, and closing gives it back to what opened the dialog.
- **Put the finishing buttons in `footer`,** the main one last. A long body scrolls, while the title and the footer stay.
- **With unsaved work, ask before leaving:** set `closeOnEscape` and `closeOnBackdropPress` to `false` while there is any, and open an `AlertDialog` from `onCancel` and from the close button's `onOpenChange`. Escape closes only the topmost of two.
- **Opened from a menu item,** the dialog stands outside the `Menu`, which unmounts its items as it closes.
- **On Windows a `WebView` covers a dialog,** as it is a window of its own. Hide it while the dialog is open.

Search terms: modal, popup dialog, modal form, edit dialog.

## When not to use

| Need                                         | Use instead   |
| -------------------------------------------- | ------------- |
| Confirming an action, such as deleting       | `AlertDialog` |
| Edge-docked inspector or bottom drawer       | `Sheet`       |
| Something small beside its trigger           | `Popover`     |
| Saying what happened, with nothing to decide | `Toast`       |

## API

### `DialogProps`

| Name                       | Type                                                             | Default  | Description                                                                                      |
| -------------------------- | ---------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------ |
| `open`                     | `boolean`                                                        | required | Controlled open state.                                                                           |
| `onOpenChange`             | `(event: { open: boolean; reason: DialogChangeReason }) => void` | —        | Runs when the user closes it: Escape, a press outside or the close button.                       |
| `onCancel`                 | `() => void`                                                     | —        | Runs when the user tries to leave by Escape or a press outside, also when `closeOn*` refuses it. |
| `title`                    | `string`                                                         | required | Names the task: a level-2 heading and the dialog's accessible name.                              |
| `description`              | `string`                                                         | —        | What the task needs or does, read after the title.                                               |
| `children`                 | `JSX.Element`                                                    | —        | The task. Scrolls when it is too long.                                                           |
| `footer`                   | `JSX.Element`                                                    | —        | The buttons that finish the task, the main one last.                                             |
| `closeButton`              | `boolean`                                                        | `true`   | Shows a close button beside the title.                                                           |
| `closeOnEscape`            | `boolean`                                                        | `true`   | Escape closes it.                                                                                |
| `closeOnBackdropPress`     | `boolean`                                                        | `true`   | A press outside closes it.                                                                       |
| `glass`                    | `boolean \| "clear"`                                             | `false`  | Draws the dialog as glass.                                                                       |
| `class`, `style`, `testID` | —                                                                | —        | Styling and test hooks (`<testID>-panel`, `<testID>-close`, `<testID>-backdrop`).                |

## Examples

```tsx
import { AlertDialog, Button, Dialog, Field, FieldLabel, Input } from "xshell-ui";

// With unsaved work, every way out asks first.
const leave = () => (dirty() ? asking.set(true) : editing.set(false));

<Dialog
  open={editing()}
  onOpenChange={leave}
  onCancel={() => dirty() && asking.set(true)}
  closeOnEscape={!dirty()}
  closeOnBackdropPress={!dirty()}
  title="Edit host"
  footer={<Button variant="primary" label="Save" onPress={save} />}
>
  <Field>
    <FieldLabel>Name</FieldLabel>
    <Input value={name()} onChange={({ value }) => name.set(value)} />
  </Field>
</Dialog>;

<AlertDialog
  open={asking()}
  onOpenChange={({ open }) => asking.set(open)}
  title="Discard your changes?"
  description="The host keeps its old name."
  confirmLabel="Discard"
  cancelLabel="Keep editing"
  destructive
  onConfirm={() => editing.set(false)}
/>;
```
