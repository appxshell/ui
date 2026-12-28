# Toggle

Wraps `nsh/base` `Toggle` for two-state pressed toolbar controls.

## Parts

`container`, `label`, `icon`.

## Looks

- `soft` is a secondary button that stays down: the same face at rest, under the pointer and in focus.
- Pressed fills with `selection`, and the pointer does not change it.

## Acceptance

1. Reported as a button with pressed state.
2. Pressing flips pressed state.
3. Disabled toggle refuses presses.
