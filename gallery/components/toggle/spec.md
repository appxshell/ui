# Toggle

Wraps `nsh/base` `Toggle` for two-state pressed toolbar controls.

## Parts

`container`, `label`, `icon`.

## Looks

- `soft` is a secondary button that stays down: the same face at rest, under the pointer and in focus.
- Pressed fills with `selection`, and the pointer does not change it. It is not raised, so it has no light and no shadow.

## Acceptance

1. Reported as a button with pressed state.
2. Pressing flips pressed state.
3. Disabled toggle refuses presses.
4. `ref` focuses the toggle.
5. A base press hook passes through, and disabled keeps blocking.
6. Under Shell UI it has a shadow only while it is off.
