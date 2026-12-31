# Menu

Wraps `nsh/base` `Menu`, `ContextMenu`, `Submenu`, `MenuItem` and `MenuSeparator` on the `float` layer.

## Parts

- `popup`: anchored command list (auto-switches to bottom sheet on narrow touch screens).
- `title`: a string given as `header`, above the items.
- `item`, `itemPill`, `itemIcon`, `itemLabel`, `itemShortcut`, `itemCheck`: command rows with check/radio/destructive states.
- `label`, `separator`, `submenuBack`: section headers, dividers and touch submenu back bar.

## Acceptance

1. Pressing the trigger opens the menu showing labels, items, shortcuts and destructive rows.
2. Selecting an item runs `onSelect` and closes the menu.
3. Disabled items refuse selection.
4. Items made from a signal follow it while the menu, context menu or submenu is open.
5. A field that a keyboard choice opens with `autoFocus` keeps the focus as the menu closes.
6. Items with `checked` keep the menu open, so several can be set in one go.
7. As a sheet its last item ends above the home indicator; on a wide tablet it stays at its trigger (`phone-panels` tests).
8. Under a finger a long command wraps; under a pointer it stays on one line (`phone-panels` tests).
9. Rows are `space-row-gap` apart in every theme, and a check does not move their text. A menu is at least `minWidth` wide.
10. A `header` stays above the items while they scroll, in the popup and in the sheet, and follows a signal (`popup-header` tests).
