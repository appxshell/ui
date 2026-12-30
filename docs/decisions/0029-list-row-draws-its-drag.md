# 0029 ListRow draws its drag again

2026-12-30. Accepted. Changes point 4 of [0021](0021-no-tabs-and-list-group.md).

## Context

Decision 0021 left the drag of a row to a View around it. The behavior does belong there, since nsh/base Button takes no part in a
drag. But every app then had to draw the faded row, what follows the pointer and the line where it lands, with colors and gaps
that only ui knows.

## Decision

1. **ListRow takes NSH's drag props** and puts them on a View around the row, which is there only for a row that is dragged or takes a drop.
2. **The app says where a drop would land,** with `dropMark`: `before`, `after` or `into`. ListRow draws it.
3. **What follows the pointer is the title on the surface of what floats,** unless the app draws its own.
4. **The order stays with the app.** `gallery/recipes/ReorderList.tsx` is the example, with the menu that a keyboard needs.

## Turned down

- Marking the row by itself while something is over it, as Card does: between rows of an order the outline would jump from one to the next and
  say "into", which is wrong.
- A sortable list component: what may go where, and what a move means, is of the app, and NSH List and ListGroup would each need one.
- Drag in Tree: no app needs it yet.
