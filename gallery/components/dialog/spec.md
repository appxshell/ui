# Dialog

Wraps `nsh/base` `Dialog` on the `modal` layer with centered modal layout, scrim, close button, `dialog` / `alertdialog` roles, and platform spring entrance.

## Parts

- `backdrop`: dimmed scrim behind the modal.
- `center`, `panel`: centered modal surface reading `layer.modal` tokens.
- `header`, `title`, `description`, `body`, `footer`: structured modal regions.

## Acceptance

1. Opening displays the dialog title, description, body and footer buttons.
2. Pressing the close button or Escape closes the dialog.
3. `role="alertdialog"` reports the alertdialog role and keeps backdrop click from dismissing accidentally.
