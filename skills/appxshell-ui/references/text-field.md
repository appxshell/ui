<!-- Generated from docs/reference/text-field.md by `bun run fix`. Do not edit by hand. -->

# TextField

Single-line and multiline text input wrapping `nsh/base` `Input` (`xshell-ui`).

## Usage

Collect text, passwords, or filter queries with theme-calibrated `fieldEdge` borders, `FieldContext` invalid/disabled inheritance, auto-growing multiline support, optional clear button (works controlled and uncontrolled with IME composition commit), and damped horizontal reject shake.

Search terms: input, text input, textarea, search box, password, clearable.

## When not to use

| Need                       | Use instead     |
| -------------------------- | --------------- |
| Picking from fixed options | `Select`        |
| Segmented time/date entry  | `DateTimeField` |

## API

### `TextFieldProps`

| Name                                                                             | Type                             | Default         | Description                                                                              |
| -------------------------------------------------------------------------------- | -------------------------------- | --------------- | ---------------------------------------------------------------------------------------- |
| `value`, `defaultValue`                                                          | `string`                         | —               | Controlled or initial uncontrolled text.                                                 |
| `onValueChange`                                                                  | `(value: string) => void`        | —               | Runs when text changes.                                                                  |
| `onSubmit`                                                                       | `(value: string) => void`        | —               | Runs on Return outside IME composition.                                                  |
| `placeholder`                                                                    | `string`                         | —               | Shown while empty.                                                                       |
| `variant`                                                                        | `"default" \| "soft" \| "ghost"` | `"default"`     | Theme edge, borderless muted fill, or transparent inline well.                           |
| `multiline`                                                                      | `boolean`                        | `false`         | Multiline text area mode.                                                                |
| `grow`                                                                           | `boolean \| number`              | `false`         | Auto-grows multiline height up to `5` (or custom) lines.                                 |
| `clearable`                                                                      | `boolean`                        | `false`         | Shows a trailing clear button when non-empty and editable.                               |
| `reject`                                                                         | `number`                         | —               | Increment to play a horizontal reject shake + error haptic.                              |
| `masked`, `readOnly`, `disabled`, `invalid`                                      | `boolean`                        | `false`         | Password masking, read-only state, and `FieldContext`-inherited disabled/invalid states. |
| `leading`, `trailing`                                                            | `JSX.Element`                    | —               | Slots before/after the input.                                                            |
| `keyboardType`, `returnKeyType`, `autoCapitalize`, `autoCorrect`, `autoComplete` | `InputProps`                     | native defaults | Platform input hints.                                                                    |
| `accessibilityLabel`, `accessibilityDescribedBy`, `class`, `style`, `testID`     | —                                | —               | Accessibility and styling props (`<testID>-container` on outer well).                    |

## Examples

```tsx
import { Field, Icon, TextField } from "xshell-ui";

<Field label="Relay endpoint">
  <TextField
    clearable
    leading={<Icon name="search" size={14} tone="muted" />}
    placeholder="relay.xshell.app"
    value={host()}
    onValueChange={(v) => host.set(v)}
  />
</Field>;
```
