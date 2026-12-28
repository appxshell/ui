# Select

Wraps `nsh/base` `Select` with a trigger drawn as a field: glass where the theme's controls are, else with the theme's field edge.

## Parts

`trigger`, `value`, `placeholder`, `chevronWrap`, `popup`, `item`, `itemLabel`, `groupHeader`.

## Acceptance

1. Renders selected item label (controlled and uncontrolled `defaultValue`) or placeholder text.
2. Opens popup and selects another item.
3. Supports the disabled state.
4. The options and the search field are rows of one height and width whose text starts where the value does (`control-height` tests, every theme and density).
