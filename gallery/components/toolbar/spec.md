# Toolbar

The spec summary for Toolbar, ToolbarGroup and ToolbarSeparator, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0").

## Wraps

nsh/base `Toolbar`, `ToolbarGroup` and `ToolbarSeparator`, which give it one Tab stop and move among its items with the arrow keys.

## Parts

| Part        | What it is                                     |
| ----------- | ---------------------------------------------- |
| `container` | The items, in a row or a column                |
| `group`     | Items that belong together                     |
| `separator` | A hairline across the direction of the toolbar |

## Props

The props are in [toolbar.md](../../../docs/reference/toolbar.md).

## Looks

- It has no surface: the `Panel` around it draws one.
- Items stand `space-control-gap` apart, those of a group `space-part-gap`.
- Its buttons and toggles are `ghost` by default, with labels in the neutral color; the main color says that a toggle is on.
- A `ToggleGroup` in it draws no track. What a popover, dialog or sheet shows has its usual look.
- Disabled is drawn at 50% opacity.

## Acceptance

1. Is one Tab stop, whose arrow keys move among the items.
2. Disables all of its items at once.
3. A separator runs across the direction of the toolbar.
4. Its buttons and toggles are bare by default, and what a popover in it shows is not.
5. A toggle group in it draws no track and follows its direction.
