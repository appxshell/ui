<!-- Generated from docs/reference/alert-dialog.md by `bun run fix`. Do not edit by hand. -->

# AlertDialog

A question the user answers before an action continues, wrapping `nsh/base` `Dialog` with the `alertdialog` role (`xshell-ui`). A task the user may leave at any time is a [`Dialog`](dialog.md).

## Usage

Ask someone to confirm an action before it continues, such as deleting a project.

- **Ask in `title`, answer in the buttons.** The title names what it is about ("Delete this project?"), `description` says what happens if the user agrees, and `confirmLabel` is the action ("Delete", not "OK").
- **It needs an answer.** There is no close button, a press outside does nothing, and it stays a centered dialog on a phone. The focus starts on Cancel, and Escape is the same as Cancel.
- **Return the action's Promise from `onConfirm`.** The dialog stays open and can't be closed until it settles. If it rejects, the dialog stays, shows the error's `message` and can be tried again, so throw an error the user can read.
- **For what can't be undone at all,** ask for a typed word in `children` and hold the button back with `confirmDisabled`.
- **For a list, use one dialog** and a signal with the item it is about, not one dialog per row. If the action removes the button that opened it, move the focus yourself, to the next row or the list.

Do not ask about what can be undone: do it, and offer Undo in a `Toast`.

Search terms: confirm, confirmation, destructive, delete, are you sure, alert, modal question.

## When not to use

| Need                                         | Use instead                   |
| -------------------------------------------- | ----------------------------- |
| A task with fields, or something to read     | `Dialog`                      |
| An action that can be undone                 | `toast.show` with an `action` |
| Saying what happened, with nothing to decide | `Toast`                       |
| An error in what the user typed              | `FieldError`                  |

## API

### `AlertDialogProps`

| Name                       | Type                                                                | Default                        | Description                                                                                               |
| -------------------------- | ------------------------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `open`                     | `boolean`                                                           | required                       | Controlled open state.                                                                                    |
| `onOpenChange`             | `(event: { open: boolean; reason: "confirm" \| "cancel" }) => void` | —                              | Runs when it closes: `confirm` once `onConfirm` has succeeded, `cancel` for the cancel button and Escape. |
| `title`                    | `string`                                                            | required                       | The question.                                                                                             |
| `description`              | `string`                                                            | —                              | What happens if the user agrees, read after the title.                                                    |
| `children`                 | `JSX.Element`                                                       | —                              | What the user must do before agreeing, such as typing a name.                                             |
| `confirmLabel`             | `string`                                                            | required                       | The agreeing button, named after the action.                                                              |
| `cancelLabel`              | `string`                                                            | "Cancel" in the app's language | The other button.                                                                                         |
| `destructive`              | `boolean`                                                           | `false`                        | Draws the agreeing button as destructive.                                                                 |
| `confirmDisabled`          | `boolean`                                                           | `false`                        | The user can't agree yet.                                                                                 |
| `onConfirm`                | `() => unknown`                                                     | —                              | The action. A returned Promise keeps the dialog open until it settles.                                    |
| `glass`                    | `boolean \| "clear"`                                                | `false`                        | Draws the dialog as glass.                                                                                |
| `class`, `style`, `testID` | —                                                                   | —                              | Styling and test hooks (`<testID>-panel`, `<testID>-cancel`, `<testID>-confirm`, `<testID>-error`).       |

## Examples

```tsx
import { AlertDialog } from "xshell-ui";

<AlertDialog
  open={doomed() !== null}
  onOpenChange={() => doomed.set(null)}
  title={`Delete ${doomed()?.name}?`}
  description="Its files are deleted for everyone on the team."
  confirmLabel="Delete"
  destructive
  onConfirm={() => deleteProject(doomed()!.id)}
/>;
```
