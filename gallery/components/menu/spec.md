# Menu

Wraps `nsh/base` `Menu`, `ContextMenu`, `Submenu`, `MenuItem` and `MenuSeparator` on the `float` layer.

## Parts

- `popup`: anchored command list (auto-switches to bottom sheet on narrow touch screens).
- `item`, `itemPill`, `itemIcon`, `itemLabel`, `itemShortcut`, `itemCheck`: command rows with check/radio/destructive states.
- `label`, `separator`, `submenuBack`: section headers, dividers and touch submenu back bar.

## Acceptance

1. Pressing the trigger opens the menu showing labels, items, shortcuts and destructive rows.
2. Selecting an item runs `onSelect` and closes the menu.
3. Disabled items refuse selection.
