# ShortcutInput

Wraps `nsh/base` `ShortcutInput` for recording keyboard shortcuts with theme field edges and `FieldContext` inheritance.

## Parts

`container`, `face`, `input`.

## Acceptance

1. Renders formatted initial shortcut and empty placeholder.
2. Focuses and records a pressed keystroke or clears with Backspace.
3. Disabled and invalid states behave and render distinctly.
