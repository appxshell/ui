# Tree

The spec summary for Tree, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0").

## Wraps

nsh/base `Tree`, which opens and closes items, moves with the arrow keys and draws only the rows in view.

## Parts

| Part        | What it is                                                                               |
| ----------- | ---------------------------------------------------------------------------------------- |
| `container` | The scrolling box; shows the focus                                                       |
| `list`      | The rows and their distance to the edge                                                  |
| `item`      | A row                                                                                    |
| `content`   | What is in a row, indented by its depth                                                  |
| `indicator` | The bar at the start of the current row, where the theme has one                         |
| `chevron`   | Points down while the item is open; its room stays empty beside an item without children |
| `leading`   | An optional icon before the label                                                        |
| `label`     | The name of the item                                                                     |
| `trailing`  | An optional count or badge                                                               |
| `empty`     | What shows without rows                                                                  |

## Props

The props are in [tree.md](../../../docs/reference/tree.md).

## Looks

- Rows stand as in a ListGroup, and the current one is marked as a current ListRow is.
- The mark covers the whole row, whatever its depth.

## Acceptance

1. A press on a folder shows or hides what is under it.
2. The arrow keys move, open and close, and Return opens an item.
3. An item is indented under its folder.
4. Says when it has no rows.
5. A chosen row keeps its color under the pointer.
