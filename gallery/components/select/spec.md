# Select

Wraps `nsh/base` `Select` with a trigger drawn as a field with the theme's field edge, or as glass with `glass`.

## Parts

`trigger`, `value`, `placeholder`, `chevronWrap`, `popup`, `title`, `item`, `itemLabel`, `groupHeader`.

## Acceptance

1. Renders selected item label (controlled and uncontrolled `defaultValue`) or placeholder text.
2. Opens popup and selects another item.
3. Supports the disabled state.
4. While the list is open the trigger keeps its resting fill, whatever the pointer does.
5. The options and the search field are rows of one height and width whose text starts where the value does (`control-height` tests, every theme and density).
6. In the sheet of a phone the last option ends above the home indicator or the keyboard, and the chips of a `Combobox` wrap inside the field (`phone-panels` tests).
7. The search field grows with the system's text, as the options do (`phone-panels` tests).
8. Under a finger a long option wraps; under a pointer it stays on one line (`phone-panels` tests).
9. A `header` stays above the search field and the options while they scroll, in the popup and in the sheet; its text starts where theirs does (`popup-header` tests).
