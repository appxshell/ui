<!-- Generated from docs/reference/switch.md by `bun run fix`. Do not edit by hand. -->

# Switch

Binary on/off setting control wrapping `nsh/base` `Switch` with optional OS mobile switch delegation (`xshell-ui`).

## Usage

Toggle an immediate binary setting on or off. On matching mobile platform themes (`Apple` on iOS, `Material` on Android), delegates to the registered native adapter (`registerNativeControls()`) unless `native={false}`. Inside a `Field` without its own visible label or `accessibilityLabel`, the field label names and toggles the switch when the field is enabled.

Search terms: toggle switch, boolean setting, on off.

## When not to use

| Need                                                         | Use instead                  |
| ------------------------------------------------------------ | ---------------------------- |
| Multi-select form checklist or confirmation requiring Submit | `Checkbox` / `CheckboxGroup` |
| Toolbar button holding pressed state                         | `Toggle`                     |

## API

### `SwitchProps`

| Name                                                                                              | Type                                    | Default            | Description                                                                                         |
| ------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------ | --------------------------------------------------------------------------------------------------- |
| `checked`                                                                                         | `boolean`                               | required           | Controlled on/off state.                                                                            |
| `onChange`                                                                                        | `(event: { checked: boolean }) => void` | —                  | Runs when toggled.                                                                                  |
| `label`                                                                                           | `string`                                | —                  | Visible label beside the switch.                                                                    |
| `native`                                                                                          | `boolean`                               | theme/host default | Overrides native mobile switch delegation.                                                          |
| `disabled`                                                                                        | `boolean`                               | `false`            | Inherits `disabled` and `invalid` (NSH 0.11+) from `FieldContext`.                                  |
| `accessibilityLabel`, `accessibilityHint`, `accessibilityDescribedBy`, `class`, `style`, `testID` | —                                       | —                  | Accessibility and styling props.                                                                    |
| `ref`                                                                                             | `BaseSwitchProps["ref"]`                | —                  | Focuses the switch (callback ref or signal); forwarded to a delegated native switch adapter.        |
| `glass`                                                                                           | `boolean \| "clear"`                    | `false`            | Draws the track as glass, tinted with the main color while on; the system's own switch has its own. |

## Examples

```tsx
import { Switch } from "xshell-ui";

<Switch label="Auto relay fallback" checked={autoRelay()} onChange={({ checked: v }) => autoRelay.set(v)} />;
```
