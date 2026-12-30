# 0027 Textarea leaves Input

2026-12-30. Accepted.

## Context

Input had `multiline` and `grow`. Corners, padding, alignment and height each had a second form behind that switch, and the second
one was wrong: on a phone a single row stuck to the top. The types allowed what means nothing, such as `masked` or `clearable`
with several lines.

## Decision

1. **Textarea is a component of its own,** in the group of Input as PasswordInput is, so it takes no place under the cap.
   `multiline` and `grow` are gone from Input. This breaks apps that use them.
2. **It always grows with its text,** from `minRows` (1) to `maxRows` (5). The names are those of NSH's `Editor`.
3. **Both share `text-field.tsx`,** which is not exported, so fill, edge, focus and errors stay the same.

## Turned down

- A field with a toolbar or a send button: the app composes it.
- A height the user drags: it grows by itself, and phones have no such handle.
