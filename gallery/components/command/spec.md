# Command

The spec summary for Command, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0").

## Wraps

nsh/base `Command`, which filters the items, keeps the highlight and runs the chosen one.

## Parts

| Part        | What it is                      |
| ----------- | ------------------------------- |
| `container` | The search row and the list     |
| `searchBar` | The search row, over a hairline |
| `search`    | The text the user types         |
| `list`      | The items; scrolls              |
| `separator` | The hairline between groups     |
| `heading`   | The name of a group             |
| `shortcut`  | The keys of an item             |

## Props

The props are in [command.md](../../../docs/reference/command.md).

## Looks

- Rows look like those of a menu and follow `menuHighlight`.
- It has no surface: the Card, Dialog or Popover around it draws one.
- An icon is drawn in the color of its row, also on a `primary` highlight.

## Acceptance

1. Typing narrows the list, by keywords too, and Return runs the item.
2. A press runs an item, and a disabled one does nothing.
3. Shows groups, keys and that nothing matches.
4. Escape with nothing typed asks to close.
