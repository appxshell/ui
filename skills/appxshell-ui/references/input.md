<!-- Generated from docs/reference/input.md by `bun run fix`. Do not edit by hand. -->

# Input

Text input of one line wrapping `nsh/base` `Input` (`xshell-ui`).

## Usage

Let the user type a short value, with theme-calibrated `fieldEdge` borders, `FieldContext` invalid/disabled inheritance, optional clear button (works controlled and uncontrolled with IME composition commit), and damped horizontal reject shake.

A placeholder is an example, not a name. Put a character count or a format in a `FieldDescription`.

Inside a `Field`, the `FieldLabel` names the input and pressing it focuses the input. Search terms: input, text input, search box, clearable.

A search bar that floats at the bottom of a phone page is two glass controls in a row, each a surface of its own. Let the row
follow the keyboard and the safe area:
`marginBottom: "env(keyboard-inset-height)"` and `paddingBottom: "env(safe-area-inset-bottom)"`. The example is below.

## When not to use

| Need                       | Use instead                        |
| -------------------------- | ---------------------------------- |
| A text of several lines    | [Textarea](textarea.md)            |
| A password                 | [PasswordInput](password-input.md) |
| Picking from fixed options | `Select`                           |
| Segmented time/date entry  | `DateTimeInput`                    |

## API

### `InputProps`

| Name                                                                             | Type                                              | Default         | Description                                                                                                                                 |
| -------------------------------------------------------------------------------- | ------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`, `defaultValue`                                                          | `string`                                          | —               | Controlled or initial uncontrolled text.                                                                                                    |
| `onChange`                                                                       | `(event: { value: string }) => void`              | —               | Runs when text changes.                                                                                                                     |
| `onSubmit`                                                                       | `(event: { value: string }) => void`              | —               | Runs on Return outside IME composition.                                                                                                     |
| `onFocus`, `onBlur`                                                              | `() => void`                                      | —               | Runs when the field takes or loses the focus. Check the text in `onBlur`.                                                                   |
| `onSelectionChange`                                                              | `(event: { start: number; end: number }) => void` | —               | Runs when the caret or the selection moves; its ends are in UTF-16 units. `inputRef`'s `setSelection(start, end?)` moves it.                |
| `onCaretMove`                                                                    | `(event: CaretEvent) => void`                     | —               | Where the caret is: `bounds` in the input, `pageBounds` in the window, the `anchor` of an NSH `Overlay` such as a list of names to mention. |
| `placeholder`                                                                    | `string`                                          | —               | Shown while empty.                                                                                                                          |
| `clearable`                                                                      | `boolean`                                         | `false`         | Shows a trailing clear button (localised accessibility label `"Clear"`) when non-empty and editable.                                        |
| `reject`                                                                         | `number`                                          | —               | Increment to play a horizontal reject shake + error haptic.                                                                                 |
| `masked`, `readOnly`, `disabled`, `invalid`                                      | `boolean`                                         | `false`         | Password masking, read-only state, and `FieldContext`-inherited disabled/invalid states.                                                    |
| `leading`, `trailing`                                                            | `JSX.Element`                                     | —               | Slots before/after the input.                                                                                                               |
| `inputRef`                                                                       | `(el: InputRef) => void`                          | —               | Receives the underlying `InputRef` for focus chaining (`nextRef?.focus()`).                                                                 |
| `maxLength`                                                                      | `number`                                          | —               | Maximum character count (Unicode code points).                                                                                              |
| `submitBehavior`                                                                 | `InputProps["submitBehavior"]`                    | native default  | Return key behavior: `"submit"` or `"blurAndSubmit"`.                                                                                       |
| `autoFocus`, `selectTextOnFocus`                                                 | `boolean`                                         | `false`         | Focus on mount and select all text on focus.                                                                                                |
| `pasteBehavior`, `pasteMaxSize`, `onPaste`                                       | `InputProps`                                      | `"insert"`      | Native paste control and rich paste event (`text`, `files`, `uris`, `tooLarge`).                                                            |
| `onCompositionChange`                                                            | `InputProps["onCompositionChange"]`               | —               | IME composition lifecycle (`{ composing, text }`).                                                                                          |
| `keyboardType`, `returnKeyType`, `autoCapitalize`, `autoCorrect`, `autoComplete` | `InputProps`                                      | native defaults | Platform input hints (`autoCorrect` defaults on in NSH 0.11+ including Windows; pass `false` for code/IDs/usernames).                       |
| `inputAccessoryViewID`                                                           | `string`                                          | —               | The `nativeID` of the `InputAccessoryView` (`nsh/mobile`) shown over the keyboard. iOS only.                                                |
| `accessibilityLabel`, `accessibilityDescribedBy`, `class`, `style`, `testID`     | —                                                 | field label     | Accessibility (name defaults to `Field` label) and styling props (`<testID>-container` on outer well).                                      |
| `glass`                                                                          | `boolean \| "clear"`                              | `false`         | Draws the field as glass. An error keeps its red edge.                                                                                      |

## Examples

```tsx
import { Field, FieldLabel, Icon, Input } from "xshell-ui";

<Field>
  <FieldLabel>Relay endpoint</FieldLabel>
  <Input
    clearable
    leading={<Icon name="search" size={14} tone="muted" />}
    placeholder="relay.xshell.app"
    value={host()}
    onChange={({ value: v }) => host.set(v)}
  />
</Field>;
```

A search bar at the bottom of a phone page:

```tsx
import { View } from "nsh";
import { Icon, IconButton, Input } from "xshell-ui";

<View
  class="absolute inset-x-0 bottom-0 flex-row items-center gap-2 px-4"
  style={{ marginBottom: "env(keyboard-inset-height)", paddingBottom: "env(safe-area-inset-bottom)" }}
>
  <Input glass class="flex-1" leading={<Icon name="search" />} placeholder="Search" accessibilityLabel="Search" />
  <IconButton glass accessibilityLabel="New" icon={<Icon name="plus" />} onPress={create} />
</View>;
```

A bar over the iOS keyboard, here with a button that writes a mention:

```tsx
import { type InputRef, View } from "nsh";
import { InputAccessoryView } from "nsh/mobile";
import { Button, Textarea } from "xshell-ui";

let field: InputRef | undefined;

<Textarea accessibilityLabel="Message" inputRef={(el) => (field = el)} inputAccessoryViewID="message-tools" />;
<InputAccessoryView nativeID="message-tools">
  <View class="bg-background flex-row justify-end p-2">
    <Button variant="ghost" label="Mention" onPress={() => field?.insertText("@")} />
  </View>
</InputAccessoryView>;
```
