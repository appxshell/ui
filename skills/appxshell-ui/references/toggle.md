<!-- Generated from docs/reference/toggle.md by `bun run fix`. Do not edit by hand. -->

# Toggle

Stateful pressed button (`Toggle`) and toggle toolbar (`ToggleGroup`) wrapping `nsh/base` `Toggle` and `ToggleGroup` (`xshell-ui`).

## Usage

Turn one thing on or off with a button that stays pressed, such as Bold or Mute, or several in a `ToggleGroup`.

- **Keep the label the same in both states.** Screen readers say whether it is pressed, so "Mute" must not become "Unmute".
- **A single-choice group can be emptied by default.** Set `deselectable={false}` where one always applies.
- In a group the arrow keys only move the focus; Space or Return presses.

Search terms: pressed button, toolbar toggle, filter chip, toggle group.

## When not to use

| Need                                 | Use instead             |
| ------------------------------------ | ----------------------- |
| One-shot action without held state   | `Button` / `IconButton` |
| Persistent on/off preference setting | `Switch`                |
| A task or item marked as done        | `Checkbox`              |
| Sliding-plate mode switcher          | `SegmentedControl`      |

## API

### `ToggleProps`

| Name                                                         | Type                                    | Default     | Description                                                                                                                     |
| ------------------------------------------------------------ | --------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `label`                                                      | `string`                                | —           | Visible text label (omit for icon-only toggle; provide `accessibilityLabel`).                                                   |
| `icon`                                                       | `JSX.Element`                           | —           | Optional icon.                                                                                                                  |
| `value`                                                      | `string`                                | —           | Item value when composed inside `<ToggleGroup>`.                                                                                |
| `pressed`                                                    | `boolean`                               | `false`     | Controlled pressed state (`aria-pressed`).                                                                                      |
| `onChange`                                                   | `(event: { pressed: boolean }) => void` | —           | Runs when toggled.                                                                                                              |
| `variant`                                                    | `"outline" \| "ghost"`                  | `"outline"` | A line around it, or a hollow under Shell UI; or bare. `"ghost"` by default in a `Toolbar`.                                     |
| `disabled`, `accessibilityLabel`, `class`, `style`, `testID` | —                                       | —           | State, accessibility, and styling props.                                                                                        |
| `ref`                                                        | `BaseToggleProps["ref"]`                | —           | Focuses the underlying `nsh/base` toggle (callback ref or signal).                                                              |
| `glass`                                                      | `boolean \| "clear"`                    | `false`     | Draws the toggle as glass, with the plate of a chosen segment on it while pressed. In a `"ghost"` group the track is the glass. |

Other `nsh/base` `Toggle` props pass through before `Toggle`'s own props; `pressed`, `disabled`, styling, and toggle behavior still win.

### `ToggleGroupProps<T extends string = string>`

| Name                                                                                                 | Type                                  | Default   | Description                                                                                                                            |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `value`                                                                                              | `readonly T[]`                        | required  | Selected values.                                                                                                                       |
| `onChange`                                                                                           | `(event: { value: T[] }) => void`     | —         | Runs when selection changes.                                                                                                           |
| `items`                                                                                              | `readonly ToggleGroupItemOption<T>[]` | —         | Shorthand item list (`{ value, label?, icon?, accessibilityLabel?, disabled? }`).                                                      |
| `multiple`                                                                                           | `boolean`                             | `false`   | Allows multiple active items simultaneously.                                                                                           |
| `deselectable`                                                                                       | `boolean`                             | `true`    | Allows unpressing the last active item.                                                                                                |
| `variant`                                                                                            | `"outline" \| "ghost"`                | `"ghost"` | `"ghost"`: bare toggles in a shared track, or without one in a `Toolbar`. `"outline"`: separate toggles, each with a line or a hollow. |
| `disabled`, `accessibilityLabel`, `accessibilityDescribedBy`, `class`, `style`, `testID`, `children` | —                                     | —         | State, accessibility, and children props. In a `Field` the group takes the name, description and disabled state.                       |
| `glass`                                                                                              | `boolean \| "clear"`                  | `false`   | Draws the track as glass, or each toggle of a group without a track.                                                                   |

## Examples

```tsx
import { Icon, Toggle, ToggleGroup } from "xshell-ui";

<Toggle
  variant="ghost"
  accessibilityLabel="Pin session"
  pressed={pinned()}
  onChange={({ pressed: v }) => pinned.set(v)}
  icon={() => <Icon name="sparkles" size={14} />}
/>

<ToggleGroup
  multiple
  value={flags()}
  onChange={({ value: v }) => flags.set(v)}
  items={[
    { value: "tls", label: "TLS" },
    { value: "gzip", label: "Gzip" },
  ]}
/>
```
