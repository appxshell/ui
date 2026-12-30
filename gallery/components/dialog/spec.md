# Dialog and AlertDialog

Both wrap `nsh/base` `Dialog` on the `modal` layer: a scrim and a centered panel, whose title and buttons stay while a long body scrolls. `Dialog` holds a task the user may leave; `AlertDialog` asks a question that needs an answer.

## Parts

- `backdrop`: the scrim. It takes the presses outside the panel.
- `center`, `panel`: the centered surface, reading `layer.modal` tokens.
- `header`, `title`, `description`, `close`: what it is about. `AlertDialog` has no `close`.
- `scroll`, `body`: the content.
- `footer`, `error`: the buttons, and why the action failed.

## Acceptance

`Dialog`:

1. Opening shows the title, description, body and footer.
2. The close button, Escape and a press outside close it.
3. A long body scrolls between the title and the footer.
4. With `closeOn*` off it stays, and `onCancel` reports the try to leave.
5. Its built-in words are in the first of the user's languages ui has, whatever the region's formats.
6. With the keyboard up, the first tap on a button in the body presses it. Try this on a phone: a headless run does not model the tap that only hides the keyboard.

`AlertDialog`:

1. It has two buttons and no close button, and the focus starts on Cancel.
2. Escape cancels and a press outside does nothing.
3. It stays open while the action runs. A failure is shown, announced once, and can be tried again.
4. `confirmDisabled` holds the agreeing button back.
