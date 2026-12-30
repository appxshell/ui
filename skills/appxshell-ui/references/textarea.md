<!-- Generated from docs/reference/textarea.md by `bun run fix`. Do not edit by hand. -->

# Textarea

Text field of several lines that grows with its text (`xshell-ui`).

## Usage

Let the user write a note, a message or a description.

- **It grows by itself:** from `minRows` to `maxRows`, then the text scrolls. With one row it is as high as an [Input](input.md).
- **Use `minRows` to ask for more.** Three rows say that a few sentences are welcome.
- Return breaks the line. For a chat box set `submitBehavior="submit"`; on desktops Shift+Return then breaks the line.
- Put a character count or a format in a `FieldDescription`. A placeholder is an example, not a name.
- A chat box with a send button is a `Textarea` and an `IconButton` in a row of the app.

Search terms: textarea, multiline, notes, message, comment, description, autosize.

`gallery/recipes/ChatPage.tsx` in the ui.xshell repository is a page to copy: a conversation with a `Textarea` under it that stays over the keyboard, and what is selected can be quoted or copied.

## When not to use

| Need                                 | Use instead       |
| ------------------------------------ | ----------------- |
| One line, such as a name or a search | [Input](input.md) |
| Code                                 | nsh/base `Editor` |

## API

### `TextareaProps`

Every prop of [`InputProps`](https://github.com/appxshell/ui/blob/main/docs/reference/input.md#api) except `clearable`, `masked`, `leading` and `trailing`, and these:

| Name             | Type     | Default     | Description                                                                              |
| ---------------- | -------- | ----------- | ---------------------------------------------------------------------------------------- |
| `minRows`        | `number` | `1`         | Rows it shows while its text is shorter.                                                 |
| `maxRows`        | `number` | `5`         | Rows it grows to; then the text scrolls. `minRows` wins where that is more.              |
| `submitBehavior` | as NSH   | `"newline"` | What Return does: `"newline"`, or `"submit"` or `"blurAndSubmit"`, which run `onSubmit`. |

## Examples

```tsx
import { Field, FieldDescription, FieldLabel, Textarea } from "xshell-ui";

<Field>
  <FieldLabel>Notes</FieldLabel>
  <Textarea minRows={3} maxRows={8} value={note()} onChange={({ value }) => note.set(value)} />
  <FieldDescription>Only you can see this.</FieldDescription>
</Field>;
```
