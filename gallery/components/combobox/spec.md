# Combobox

The spec summary for Combobox, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0").

## Wraps

nsh/base `Combobox`, which filters, moves through the list and keeps the choice. It lives in `components/select/` and shares the options, the popup and the field look of Select.

## Parts

| Part          | What it is                               |
| ------------- | ---------------------------------------- |
| `trigger`     | The field                                |
| `leading`     | An optional icon before the text         |
| `input`       | The text the user types                  |
| `chips`       | The row of chosen values with `multiple` |
| `chip`        | One value                                |
| `chipLabel`   | Its label                                |
| `chipRemove`  | The button that removes it               |
| `clearButton` | The button that clears the choice        |
| `chevronWrap` | The chevron, or a Spinner while loading  |
| `popup`       | The list, as that of Select              |
| `title`       | A string given as `header`               |
| `groupHeader` | The heading of a group                   |

## Props

The props are in [combobox.md](../../../docs/reference/combobox.md).

## Looks

- The field follows `fieldEdge`, the popup looks like that of Select.
- Chips wrap, and the field grows with them. They are as far from its start as from its top, and their text lines up with
  the list.
- A chip lies on `selection` and is raised where the theme raises a secondary button; on glass it is the veil of what is chosen.
- The field does not look pressed: one types in it.
- The rows of the list are `space-row-gap` apart.

## Acceptance

1. Typing finds an option, by its keywords too, and Return takes it.
2. Says when nothing matches.
3. Several values are chips, each with a button that removes it.
4. Takes its name from the field and can be disabled.
5. The rows of the list are apart, and a chip is as far from the start of the field as from its top.
6. Removing a chip while typing leaves the focus, and the look of the field, as they were.
7. A `header` stays above the options while they scroll, in the popup and in the sheet (`popup-header` tests).
