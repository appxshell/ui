# 0021 SegmentedControl replaces Tabs, and ListGroup spaces list rows

2026-12-29. Accepted. Point 4 changed by [0029](0029-list-row-draws-its-drag.md).

## Context

Tabs and SegmentedControl both picked one of a few views. They differed in the mark alone, which the theme chose, and on glass
they were the same picture. No app needed a strip of tabs.

ListRow carried its own margin, which each theme set by hand. Under Material a selected row touched both edges of its panel,
rows had no gap, and the text did not line up with the heading above. WinUI's bar pushed the text aside. A row with a checkbox
had to be assembled by the app, and then the selected fill left the checkbox out.

## Decision

1. **Tabs is gone.** SegmentedControl switches between a few views, and the app shows the content of the chosen one.
2. **ListGroup owns the distances of rows,** the same as those of a menu: `space-popup` to the edge, `space-row-gap` between.
   `space-item-x` follows from `space-container`, so text lines up in every theme. `space-item-inset` is gone.
3. **A row's corners are `radius`,** concentric with the panel. `listSelectedMark` is `tint` or `bar`; `capsule` is gone.
4. **ListRow has slots, not variants.** `leading` and `trailing` hold any element, controls included, and `children` replaces the
   text. `accessory` and the drag props are gone: the first was a second `trailing`, the others belong to a View around the row.
5. **Without `onPress` a row is content,** not a button.

## Turned down

- Listbox, with an item and an item indicator as parts: a listbox picks a value, so its items may hold no control of their own,
  while rows of tasks and settings do. nsh/base has none, and its keys would be ui's to write. The parts are the same here:
  ListGroup, ListRow, and an indicator the theme draws.
- A row for contacts or files: the slots make it, and each such prop would serve one app.
- A strip of tabs in the kit: no app needs one yet, and nsh/base Tabs has the behavior.
