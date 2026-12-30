<!-- Generated from docs/reference/kbd.md by `bun run fix`. Do not edit by hand. -->

# Kbd

The keys of a shortcut as key caps (`xshell-ui`).

## Usage

Show a shortcut in help text, an empty state, a hint or a settings page.

- **Give the keys, not their signs.** `keys` takes the notation of `nsh/keymap`, the one the app binds them with:
  `"mod+shift+p"` shows as ⇧ ⌘ P on Apple systems and as Ctrl Shift P elsewhere.
- **It is only shown.** The app binds the keys itself.
- **It takes the color of the text around it** where a component sets one, as in a tooltip, and is muted elsewhere.
- Keys the notation does not know throw, as they do in `keymap.bind`.

Search terms: keyboard key, key cap, hotkey, shortcut hint.

## When not to use

| Need                                 | Use instead                           |
| ------------------------------------ | ------------------------------------- |
| The keys of a menu row or a command  | `shortcut` of `MenuItem` or `Command` |
| The keys of the control under a hint | `shortcut` of `TooltipTrigger`        |
| Letting the user choose the keys     | `ShortcutInput`                       |
| Commands and code                    | `Text` with `mono`                    |

## API

### `KbdProps`

| Name                       | Type     | Default  | Description                                             |
| -------------------------- | -------- | -------- | ------------------------------------------------------- |
| `keys`                     | `string` | required | The shortcut as `nsh/keymap` names it: `"mod+shift+p"`. |
| `class`, `style`, `testID` | —        | —        | State and styling props.                                |

## Examples

```tsx
import { View } from "nsh";
import { Kbd, Text } from "xshell-ui";

<View class="flex-row items-center gap-2">
  <Text tone="muted">Find anything</Text>
  <Kbd keys="mod+k" />
</View>;
```
