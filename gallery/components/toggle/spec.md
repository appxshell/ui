# Toggle

Wraps `nsh/base` `Toggle` for two-state pressed toolbar controls.

## Parts

`container`, `plate` (in the hollow, while on), `label`, `icon`.

## Looks

- Off, `outline` is see-through with a line around it, and `ghost` is bare. In a theme with raised buttons and sunk tracks, as
  Shell UI, `outline` is a hollow like a track instead. On glass and under high contrast it keeps the line.
- On, the hollow stays and holds the plate of a chosen segment, and `ghost` is that plate. In a theme with flat buttons both
  have the flat fill `selection`. The line goes, but high contrast keeps it.
- In the track of a `ToggleGroup` a pressed toggle always has the plate. Its icon and label are in `primary-ink`.
- The pointer does not change the fill of a pressed toggle, and pressing it moves nothing.

## Acceptance

1. Reported as a button with pressed state.
2. Pressing flips pressed state.
3. Disabled toggle refuses presses.
4. `ref` focuses the toggle.
5. A base press hook passes through, and disabled keeps blocking.
6. Under Shell UI an outlined toggle is a hollow like a track, on and off, and a bare one has nothing. On, the first holds the
   plate of a chosen segment and the second is it, also under the pointer, at the same size.
7. In a track it has the plate of a chosen segment, also under the pointer, and keeps its size.
