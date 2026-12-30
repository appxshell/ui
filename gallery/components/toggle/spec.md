# Toggle

Wraps `nsh/base` `Toggle` for two-state pressed toolbar controls.

## Parts

`container`, `label`, `icon`.

## Looks

- Off, `outline` is see-through with a line around it, and `ghost` is bare.
- On, both look the same: in a theme whose buttons are raised the plate of a chosen segment, elsewhere the flat fill
  `selection`. The line goes, but high contrast keeps it.
- In the track of a `ToggleGroup` a pressed toggle always has the plate. Its icon and label are in `primary-ink`.
- The pointer does not change the fill of a pressed toggle, and pressing it moves nothing.

## Acceptance

1. Reported as a button with pressed state.
2. Pressing flips pressed state.
3. Disabled toggle refuses presses.
4. `ref` focuses the toggle.
5. A base press hook passes through, and disabled keeps blocking.
6. Off, an outlined toggle has a line and a bare one none; on, under Shell UI, both have the plate of a chosen segment, also
   under the pointer, at the same size.
7. In a track it has the plate of a chosen segment, also under the pointer, and keeps its size.
