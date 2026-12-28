# TextField

The spec summary for TextField, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0", "Atom roles, states and keys").

## Wraps

nsh/base `Input`, single line or multiline. Typing, the caret, selection, autocorrection, autofill and IME composition
are the platform's own. The label, description and error are Field's (a later atom); TextField takes its name from
`accessibilityLabel` until then.

## Parts

| Part          | What it is                                                       |
| ------------- | ---------------------------------------------------------------- |
| `container`   | The box around everything: fill, edge, radius, focus, error edge |
| `input`       | The text itself                                                  |
| `placeholder` | The placeholder's color, on the input                            |
| `leading`     | An optional icon or text before the input                        |
| `trailing`    | An optional icon, text or button after the input                 |

## Props

| Prop                                                                             | Type                                 | Default         |
| -------------------------------------------------------------------------------- | ------------------------------------ | --------------- |
| `value`, `defaultValue`                                                          | `string`                             | none            |
| `onChange`                                                                       | `(event: { value: string }) => void` | none            |
| `onSubmit`                                                                       | `(event: { value: string }) => void` | none            |
| `placeholder`                                                                    | `string`                             | none            |
| `multiline`, `clearable`, `masked`, `disabled`, `readOnly`, `invalid`            | `boolean`                            | `false`         |
| `leading`, `trailing`                                                            | `JSX.Element`                        | none            |
| `keyboardType`, `returnKeyType`, `autoCapitalize`, `autoCorrect`, `autoComplete` | as nsh/base `Input`                  | `Input`'s       |
| `cover`                                                                          | `number` (`0..1`)                    | the theme's own |
| `accessibilityLabel`, `testID`                                                   | `string`                             | none            |

`testID` names the input; the container takes `<testID>-container`, so tests can read its edge and size.

## Looks

- Height is `control-md` (pointer vs touch sizing from the active theme); multiline grows with its text from that height.
- Where the theme's controls are glass (`controls.material`), glass with a tone of its own and, with a `glassFills.fieldLine`,
  a thin line. Elsewhere `fieldEdge: "box"` draws four edges in `input`, or in the theme's own `faces.textField`, with `input-radius`
  (`textarea-radius` for several lines);
  `bevel-underline` makes the bottom one stronger, and `filled-underline` draws only that one.
- Hover, where the theme's fields answer the pointer, is that of a select trigger.
- Focus follows `focusStyle` on the container (`focus-within:`), in `primary-ink`: a halo, a ring or a thicker underline. A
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
7. Without glass `fieldEdge: "box"` draws four edges, and `filled-underline` a gray without one until it is invalid.
8. Pointer sizing on the desktop (32 points for `md`), touch sizing on a phone (44 points).
9. Leading and trailing content shows beside the input.
10. A Shell UI field is a capsule; one of several lines takes `textarea-radius`.
