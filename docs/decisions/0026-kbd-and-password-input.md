# 0026 Kbd, and a PasswordInput beside Input

2026-12-30. Accepted.

## Context

ShortcutInput, Tooltip and Menu each drew a shortcut their own way: one from `nsh/keymap` notation, two from signs the app had
typed, such as `"⌘C"`, which are wrong on Windows. The rules named PasswordInput as what is never admitted: Input plus a button.
Every app with an account needs it, though, and the button is more than a button: its name follows the state, the focus goes
back to the field, and the system has to know which password to fill in.

## Decision

1. **Kbd is an atom,** and the cap is 33. It takes `keys` in `nsh/keymap` notation and draws one cap for each key. It has no
   token of its own: its text is the color of the text around it, and its fill 12% of that.
2. **Every `shortcut` has that notation.** `Menu` and `Tooltip` no longer take signs. This breaks apps that pass `"⌘C"`: they
   pass `"mod+c"`.
3. **ShortcutInput and Tooltip show a Kbd; Menu and Command keep plain text.** A column of caps beside a list of names would
   outweigh the names, and no platform's menus have them.
4. **PasswordInput is in the group of Input** and takes no place under the cap. The rule against components with one added
   button stays; this is its one exception.

## Turned down

- A cap that takes any text, and a group around several: the app would choose the signs again, and the platform decides them.
- A `reveal` option of Input: it would mean nothing without `masked`, and would clash with `multiline` and `clearable`.
