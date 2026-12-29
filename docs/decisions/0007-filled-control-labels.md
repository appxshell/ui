# 0007 The label of a filled control needs 3:1

2026-12-19. Accepted. Amended by [0020](0020-layers-and-glass.md).
Amended by [0015](0015-filled-glass-controls.md): an app's product color is made deep enough for its
label; the system's accent is not.

## Context

Body text needs 4.5:1 on its background, and the runtime legibility step switched `primary-foreground` to black or
white whenever it fell under 4.5:1 on `primary`. M0 measured what that does: white on Apple's system blue (`#007AFF`)
is 4.02:1, paper on DSH Shell's product color 3.93:1 and on Link Shell's 3.54:1, so their filled buttons got black
labels, unlike the platforms' own.

## Decision

`primary-foreground` on `primary`, the label of a filled control, needs 3:1, the bar for large text, in the import
checks and in the runtime legibility step, under high contrast too. Every other text pair keeps 4.5:1, and 7:1 under
high contrast.

## Why

Platform conventions win over ui.xshell's own preference (principle P0-1), and every platform draws white on its
accent. A filled button's label is short, set at the label weight and sits on a large solid shape, which reads like
large text.

## Turned down

- Keeping 4.5:1: black labels on Apple's blue and on the product colors.
- Darkening the fill until white reaches 4.5:1: keeps white labels, but the fill is no longer the system accent or the
  product color.
