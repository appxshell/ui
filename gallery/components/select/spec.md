# Select

Wraps `nsh/base` `Select` with `default` and `soft` trigger looks obeying `field-edge` and `field-trigger` switches.

## Parts

`trigger`, `value`, `placeholder`, `chevronWrap`, `popup`, `item`, `itemLabel`, `groupHeader`.

## Acceptance

1. Renders selected item label (controlled and uncontrolled `defaultValue`) or placeholder text.
2. Opens popup and selects another item.
3. Supports `default` and `soft` trigger variants and disabled state.
