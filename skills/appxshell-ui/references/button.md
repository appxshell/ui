<!-- Generated from docs/reference/button.md by `bun run fix`. Do not edit by hand. -->

# Button

One-shot action controls (`Button`, `IconButton`) wrapping `nsh/base` `Button` (`xshell-ui`).

## Usage

Trigger a single action on press. Returning a Promise from `onPress` automatically puts the button into a `busy` spinner state until settled while preventing duplicate clicks.

Search terms: action, submit, cta, icon button, press, pending, busy.

## When not to use

| Need                                       | Use instead                                               |
| ------------------------------------------ | --------------------------------------------------------- |
| Holding an on/off or active selected state | `Toggle`, `ToggleGroup`, `SegmentedControl`, or `ListRow` |
| Inline text navigation to a URL            | `Link`                                                    |

## API

### `ButtonProps`

| Name                 | Type                                                                | Default       | Description                                                                                  |
| -------------------- | ------------------------------------------------------------------- | ------------- | -------------------------------------------------------------------------------------------- |
| `label`              | `string`                                                            | required      | Visible action label and default accessible name.                                            |
| `onPress`            | `() => unknown`                                                     | —             | Runs once per press. Returning a Promise enters `busy` state until settled.                  |
| `variant`            | `"primary" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"secondary"` | Visual hierarchy. `Icon` / `Spinner` children inherit the matching foreground automatically. |
| `icon`               | `JSX.Element`                                                       | —             | Optional leading icon (omit `tone` so it inherits button foreground).                        |
| `expanded`           | `boolean`                                                           | `false`       | Keeps hover/active fill while an anchored menu or popover is open (`aria-expanded`).         |
| `disabled`           | `boolean`                                                           | `false`       | Disables presses and dims to 50% opacity.                                                    |
| `busy`               | `boolean`                                                           | `false`       | Shows a centered spinner without width jump, refuses presses, and dims to 70% opacity.       |
| `class`              | `string`                                                            | —             | Extra container classes.                                                                     |
| `style`              | `StyleProp<ViewStyle>`                                              | —             | Inline container style.                                                                      |
| `accessibilityLabel` | `string`                                                            | `label`       | Accessible name override.                                                                    |
| `accessibilityHint`  | `string`                                                            | —             | Action hint for screen readers.                                                              |
| `testID`             | `string`                                                            | —             | Test selector id.                                                                            |

### `IconButtonProps`

| Name                           | Type                                                                | Default   | Description                                                       |
| ------------------------------ | ------------------------------------------------------------------- | --------- | ----------------------------------------------------------------- |
| `icon`                         | `JSX.Element`                                                       | required  | Centered icon element (omit `tone` to inherit button foreground). |
| `accessibilityLabel`           | `string`                                                            | required  | Mandatory accessible name for icon-only buttons.                  |
| `onPress`                      | `() => unknown`                                                     | —         | Runs once per press; supports Promise pending state.              |
| `variant`                      | `"primary" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"ghost"` | Visual variant.                                                   |
| `expanded`, `disabled`, `busy` | `boolean`                                                           | `false`   | Same semantics as `Button`.                                       |
| `class`, `style`, `testID`     | —                                                                   | —         | Styling and test hooks.                                           |

## Examples

```tsx
import { Button, Icon, IconButton } from "xshell-ui";

<Button variant="primary" label="Save" onPress={async () => await save()} />
<Button variant="destructive" label="Delete" icon={<Icon name="x" size={14} />} onPress={onDelete} />
<IconButton variant="ghost" accessibilityLabel="Settings" icon={<Icon name="settings" size={14} />} onPress={openSettings} />
```
