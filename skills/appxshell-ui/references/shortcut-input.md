<!-- Generated from docs/reference/shortcut-input.md by `bun run fix`. Do not edit by hand. -->

# ShortcutInput

Keyboard shortcut recorder wrapping `nsh/base` `ShortcutInput` (`xshell-ui`).

## Usage

Let users record or clear a keyboard shortcut for a command or key-binding settings page. When focused, the next key
pressed with its modifiers becomes the value in `nsh/keymap` format (for example `"ctrl+shift+t"`), formatted natively
as menus show it. Pressing Escape stops recording; pressing Backspace clears the shortcut (`""`). Inside a `Field` without its own `accessibilityLabel`, the field label names and focuses the recorder; focused styling matches `Input`, and long key labels stay clipped inside the frame.

Search terms: hotkey, keybinding, shortcut recorder, keystroke, preferences.

## When not to use

| Need                                   | Use instead |
| -------------------------------------- | ----------- |
| Free-form text, command, or path entry | `Input`     |
| Picking from fixed preset choices      | `Select`    |

## API

### `ShortcutInputProps`

| Name                                                                         | Type                                 | Default                       | Description                                                                                                          |
| ---------------------------------------------------------------------------- | ------------------------------------ | ----------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `value`                                                                      | `string \| null`                     | —                             | Controlled keystroke in `nsh/keymap` notation (`""` for none).                                                       |
| `defaultValue`                                                               | `string \| null`                     | —                             | Initial keystroke when uncontrolled.                                                                                 |
| `onChange`                                                                   | `(event: { value: string }) => void` | —                             | Fires when the user records a shortcut or clears it with Backspace (`""`).                                           |
| `placeholder`                                                                | `string`                             | localised `"Press shortcut…"` | Shown when no shortcut is set.                                                                                       |
| `invalid`, `disabled`                                                        | `boolean`                            | `false`                       | Validation and disabled states (inherit from `FieldContext`).                                                        |
| `accessibilityLabel`, `accessibilityDescribedBy`, `class`, `style`, `testID` | —                                    | field label                   | Accessibility (command name; defaults to `Field` label) and styling props. The container takes `<testID>-container`. |
| `ref`                                                                        | `BaseShortcutInputProps["ref"]`      | —                             | Focuses the shortcut recorder (callback ref or signal).                                                              |
| `glass`                                                                      | `boolean \| "clear"`                 | `false`                       | Draws the field as glass. An error keeps its red edge.                                                               |

## Examples

```tsx
import { Field, FieldLabel, ShortcutInput } from "xshell-ui";

<Field>
  <FieldLabel>Quick connect</FieldLabel>
  <ShortcutInput
    accessibilityLabel="Quick connect shortcut"
    value={hotkey()}
    onChange={({ value: next }) => hotkey.set(next)}
  />
</Field>;
```
