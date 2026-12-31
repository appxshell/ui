# Input

The spec summary for Input, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0", "Atom roles, states and keys").

## Wraps

nsh/base `Input`. Typing, the caret, selection, autocorrection, autofill and IME composition
are the platform's own. The label, description and error are Field's parts; outside a `Field`, Input takes its name from
`accessibilityLabel`.

## Parts

| Part          | What it is                                                       |
| ------------- | ---------------------------------------------------------------- |
| `container`   | The box around everything: fill, edge, radius, focus, error edge |
| `input`       | The text itself                                                  |
| `placeholder` | The placeholder's color, on the input                            |
| `leading`     | An optional icon or text before the input                        |
| `trailing`    | An optional icon, text or button after the input                 |
| `button`      | The clear button, and the one that shows a password              |

## Props

| Prop                                                                             | Type                                 | Default   |
| -------------------------------------------------------------------------------- | ------------------------------------ | --------- |
| `value`, `defaultValue`                                                          | `string`                             | none      |
| `onChange`                                                                       | `(event: { value: string }) => void` | none      |
| `onSubmit`                                                                       | `(event: { value: string }) => void` | none      |
| `onFocus`, `onBlur`                                                              | `() => void`                         | none      |
| `onSelectionChange`, `onCaretMove`, `inputAccessoryViewID`                       | as nsh/base `Input`                  | none      |
| `placeholder`                                                                    | `string`                             | none      |
| `clearable`, `masked`, `disabled`, `readOnly`, `invalid`                         | `boolean`                            | `false`   |
| `leading`, `trailing`                                                            | `JSX.Element`                        | none      |
| `keyboardType`, `returnKeyType`, `autoCapitalize`, `autoCorrect`, `autoComplete` | as nsh/base `Input`                  | `Input`'s |
| `glass`                                                                          | `boolean \| "clear"`                 | `false`   |
| `accessibilityLabel`, `testID`                                                   | `string`                             | none      |

`testID` names the input; the container takes `<testID>-container`, so tests can read its edge and size.

## Looks

- Height is `control-md` (pointer vs touch sizing from the active theme); Textarea grows with its text from that height. Its
  one row stands in the middle, as that of an Input, and more rows keep that distance to the edges.
- `fieldEdge: "box"` draws the `field` fill and a `line-strong` edge, with `input-radius` (`textarea-radius` for several
  lines);
  `bevel-underline` makes the bottom one stronger. Where the theme's `field` face has a transparent line, as in Material,
  the fill alone shows the field, and high contrast draws the line.
- `glass` takes the place of the fill and the edge; an error keeps its edge.
- Hover, where the theme's fields answer the pointer, is that of a select trigger.
- Focus follows `focusStyle` on the container (`focus-within:`), in `primary-ink`: a halo or a ring, and with the double frame a thicker bottom line. A
  select trigger and a date field show the same.
- Invalid draws the edge and the focus in `destructive` and reports `invalid`.
- Read-only lies on `muted` with no edge; disabled is drawn at 50% opacity.
- The caret is `primary-ink`, the selection `selection`, the placeholder `muted-foreground`.

## Acceptance

1. It is reported as a text field named by its label.
2. Typing changes the value and reports each change.
3. The placeholder shows while it is empty.
4. Return submits the value.
5. Disabled and read-only take no typing; read-only keeps its text.
6. Invalid draws the destructive edge.
7. `fieldEdge: "box"` draws four edges, which a theme can leave out until the field is invalid.
8. Pointer sizing on the desktop (32 points for `md`), touch sizing on a phone (44 points).
9. Leading and trailing content shows beside the input.
10. A Shell UI field is a capsule; a Textarea takes `textarea-radius`.
11. Clearing the text keeps the focus in the field.
12. It reports taking and losing the focus.
13. It reports the selection and the place of the caret in the window as they move.

## PasswordInput

Input with its text hidden and a button in `trailing`. The button takes `<testID>-reveal`.

## Acceptance of PasswordInput

1. The button is named by what it does next, and the label names the field.
2. Showing it keeps the text and gives the focus to the field.
3. A disabled one cannot be shown, and a read-only one can.
4. The two eyes stand in one place and one shows at a time: they change over `duration-base`, and at once under Reduce
   Motion.

## Textarea

A field of several lines with the same parts, less `leading`, `trailing` and `button`. `text-field.tsx` draws both.

## Acceptance of Textarea

1. With one row it is as high as an Input, and the row stands in the middle.
2. It grows with its text up to `maxRows` and shrinks again.
3. It is never lower than `minRows`, even where that is more than `maxRows`.
4. Return breaks the line instead of submitting.
