# 0024 AlertDialog asks, Dialog holds a task

2026-12-30. Accepted.

## Context

`Dialog` had a `role` prop. With `role="alertdialog"` it hid its close button and ignored presses outside, and the app still had to
build the two buttons, choose where the focus starts, and handle an action that takes time or fails. Each app did that differently.

UI SDK keeps two components: a Dialog opens a focused task that can be left at any time, and an AlertDialog asks for an answer
before an action continues.

## Decision

1. **Two components.** `Dialog` has no `role`. `AlertDialog` takes the question, its answers and the action.
2. **`AlertDialog` owns the answer:** the focus starts on Cancel, Escape cancels, a press outside does nothing. While the Promise
   of `onConfirm` is pending it can't be closed, and a rejection is shown in it, to try again.
3. **They share one panel,** in the same folder, so there are still 6 groups of overlays.
4. **Unsaved work is the app's to ask about.** `Dialog`, `Sheet` and `Popover` report the try to leave in `onCancel`.

## Turned down

- NSH's native `AlertDialog.show`: it can't wait for the action, show its error, or look like the theme.
- A global `confirm()` with a host component: a second way to open the same thing, and it does not follow signals.
- A list of buttons as data: an alert with three answers is rare, and a `Dialog` with a `footer` holds it.
