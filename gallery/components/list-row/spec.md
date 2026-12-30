# ListRow

The spec summary for ListRow and ListGroup, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0", "Atom roles, states and keys").

## Wraps

nsh/base `Button` when the row has `onPress`, else a primitive `View`. ListRow is the only atom that holds a selected state:
the current item, through nsh/base Button's `selected`. ListGroup is a primitive `View` with the list role. Neither adds
keys.

## Parts

| Part          | What it is                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------------- |
| `group`       | ListGroup: the distance to the edge and between rows                                           |
| `container`   | The row: background, radius, focus                                                             |
| `indicator`   | The bar at the start of the current row, where the theme has one                               |
| `leading`     | An optional icon, picture or control before the text                                           |
| `content`     | The column holding the title and the subtitle, or `children`                                   |
| `title`       | The first line                                                                                 |
| `subtitle`    | An optional second line                                                                        |
| `trailing`    | An optional value, badge, chevron or control after the text                                    |
| `dragBox`     | A View around the row that is dragged and takes drops, there only with `dragValue` or `onDrop` |
| `dropLine`    | The line in the gap before or after the row                                                    |
| `dragPreview` | The title on the surface of what floats, unless the app draws its own                          |

## Props

The props are in [list-row.md](../../../docs/reference/list-row.md).

## Looks

- Least height is `control-lg`; the row grows with its text and never truncates it.
- Rows stand `space-popup` from the edge of their group and `space-row-gap` apart. Their corners are `radius`, concentric with
  `radius-container`, and their text starts at `space-container` from the edge.
- Hover draws `accent` and press `accent-active`; selected draws `selection` and keeps it under the pointer; focus follows
  the `focus` switch. A row without `onPress` draws none of them.
- The bar of a theme whose mark is `bar` lies over the row's edge and takes no room.
- Title is the `text-body` step in `foreground`; subtitle the `text-detail` step in `muted-foreground`.
- Dragged, the row is drawn at 40% opacity. `dropMark` draws a line of `space-row-gap` in the gap, or an outline, in
  `primary-ink`; neither moves a row.
- Disabled is drawn at 50% opacity.

## Acceptance

1. It is reported as a button named by its title and subtitle.
2. A press runs the action once.
3. On the desktop, Tab reaches it and Return presses it.
4. Selected is reported selected and drawn with a fill; a row at rest draws none.
5. Disabled takes no press and is reported disabled.
6. A long title wraps instead of truncating.
7. The subtitle sits under the title.
8. Pointer sizing on the desktop (32 points least), touch sizing on a phone (48 points).
9. In every theme a row is 4 points from its group's edge and 2 from the next, concentric with the card, and its text
   lines up with the card's heading.
10. In every theme, being selected does not move the text.
11. `ref` focuses the row.
12. Base press hooks pass through, and a disabled row blocks them.
13. Without `onPress` it is no button and does not answer the pointer.
14. A control in the row takes its own press.
15. `children` replace the lines, and the title stays the row's name.
16. A dragged row fades and its title follows the pointer; the marks move no row.
