# Kbd

The spec summary for Kbd, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0").

## Wraps

Primitive View and Text. `nsh/keymap` decides how the platform writes the keys.

## Parts

| Part        | What it is      |
| ----------- | --------------- |
| `container` | The row of caps |
| `key`       | One cap         |
| `label`     | The key's name  |

## Looks

- A cap is flat, at least square and a little taller than the caption in it, with half the corners of a control.
- Its text is the color of the text it stands beside, `muted-foreground` by default, and its fill 12% of that color, so it
  shows on any surface.

## Acceptance

1. A chord is one cap for each key, as the platform writes them.
2. Assistive tech reads the whole shortcut as one.
3. A cap of one sign is at least square, and one of a word is wider.
4. Right to left, the keys still read from left to right (`language` tests).
