<!-- Generated from docs/reference/text-field.md by `bun run fix`. Do not edit by hand. -->

# TextField

Single-line and multiline text input wrapping `nsh/base` `Input` (`xshell-ui`).

## Usage

Collect text, passwords, or filter queries with theme-calibrated `fieldEdge` borders, `FieldContext` invalid/disabled inheritance, auto-growing multiline support, optional clear button (works controlled and uncontrolled with IME composition commit), and damped horizontal reject shake.

Inside a `Field`, the field label names an unlabeled input and pressing it focuses the input. Search terms: input, text input, textarea, search box, password, clearable.

## When not to use

| Need                       | Use instead     |
| -------------------------- | --------------- |
| Picking from fixed options | `Select`        |
| Segmented time/date entry  | `DateTimeField` |

## API

### `TextFieldProps`

| Name                                                                             | Type                                 | Default         | Description                                                                                                           |
| -------------------------------------------------------------------------------- | ------------------------------------ | --------------- | --------------------------------------------------------------------------------------------------------------------- |
| `value`, `defaultValue`                                                          | `string`                             | —               | Controlled or initial uncontrolled text.                                                                              |
| `onChange`                                                                       | `(event: { value: string }) => void` | —               | Runs when text changes.                                                                                               |
| `onSubmit`                                                                       | `(event: { value: string }) => void` | —               | Runs on Return outside IME composition.                                                                               |
| `placeholder`                                                                    | `string`                             | —               | Shown while empty.                                                                                                    |
| `variant`                                                                        | `"default" \| "soft" \| "ghost"`     | `"default"`     | Theme edge, borderless muted fill, or transparent inline well.                                                        |
| `multiline`                                                                      | `boolean`                            | `false`         | Multiline text area mode.                                                                                             |
| `grow`                                                                           | `boolean \| number`                  | `false`         | Auto-grows multiline height up to `5` (or custom) lines.                                                              |
| `clearable`                                                                      | `boolean`                            | `false`         | Shows a trailing clear button (localised accessibility label `"Clear"`) when non-empty and editable.                  |
| `reject`                                                                         | `number`                             | —               | Increment to play a horizontal reject shake + error haptic.                                                           |
| `masked`, `readOnly`, `disabled`, `invalid`                                      | `boolean`                            | `false`         | Password masking, read-only state, and `FieldContext`-inherited disabled/invalid states.                              |
| `leading`, `trailing`                                                            | `JSX.Element`                        | —               | Slots before/after the input.                                                                                         |
| `inputRef`                                                                       | `(el: InputRef) => void`             | —               | Receives the underlying `InputRef` for focus chaining (`nextRef?.focus()`).                                           |
| `maxLength`                                                                      | `number`                             | —               | Maximum character count (Unicode code points).                                                                        |
| `submitBehavior`                                                                 | `InputProps["submitBehavior"]`       | native default  | Return key behavior: `"submit"`, `"blurAndSubmit"`, or `"newline"`.                                                   |
| `autoFocus`, `selectTextOnFocus`                                                 | `boolean`                            | `false`         | Focus on mount and select all text on focus.                                                                          |
| `pasteBehavior`, `pasteMaxSize`, `onPaste`                                       | `InputProps`                         | `"insert"`      | Native paste control and rich paste event (`text`, `files`, `uris`, `tooLarge`).                                      |
| `onCompositionChange`                                                            | `InputProps["onCompositionChange"]`  | —               | IME composition lifecycle (`{ composing, text }`).                                                                    |
| `keyboardType`, `returnKeyType`, `autoCapitalize`, `autoCorrect`, `autoComplete` | `InputProps`                         | native defaults | Platform input hints (`autoCorrect` defaults on in NSH 0.11+ including Windows; pass `false` for code/IDs/usernames). |
| `accessibilityLabel`, `accessibilityDescribedBy`, `class`, `style`, `testID`     | —                                    | field label     | Accessibility (name defaults to `Field` label) and styling props (`<testID>-container` on outer well).                |

## Examples

```tsx
import { Field, Icon, TextField } from "xshell-ui";

<Field label="Relay endpoint">
  <TextField
    clearable
    leading={<Icon name="search" size={14} tone="muted" />}
    placeholder="relay.xshell.app"
    value={host()}
    onChange={({ value: v }) => host.set(v)}
  />
</Field>;
```
