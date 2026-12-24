<!-- Generated from docs/reference/field.md by `bun run fix`. Do not edit by hand. -->

# Field

Form field wrapper (`Field`) and grouped fieldset (`FieldSet`) providing label, description, validation error, and automatic `FieldContext` propagation (`xshell-ui`).

## Usage

Wrap form controls (`TextField`, `Select`, `DateTimeField`, `ShortcutInput`, `RadioGroup`, `Slider`, `Checkbox`, `Switch`) so labels, helper text, error messages, `invalid`, `disabled`, and `accessibilityDescribedBy` stay wired automatically.

Search terms: form item, label, helper text, validation error, fieldset, legend.

## When not to use

| Need                                            | Use instead           |
| ----------------------------------------------- | --------------------- |
| Standalone headings or paragraphs outside forms | `Text`                |
| Grouping navigation rows                        | `Surface` + `ListRow` |

## API

### `FieldProps`

| Name                       | Type                                                                   | Default          | Description                                                                   |
| -------------------------- | ---------------------------------------------------------------------- | ---------------- | ----------------------------------------------------------------------------- |
| `label`                    | `string`                                                               | required         | Visible field label.                                                          |
| `description`              | `string`                                                               | —                | Helper copy shown when `error` is unset.                                      |
| `error`                    | `string`                                                               | —                | Validation error copy in `destructive` tone; also propagates `invalid: true`. |
| `invalid`                  | `boolean`                                                              | `Boolean(error)` | Explicit invalid state propagated via `FieldContext`.                         |
| `disabled`                 | `boolean`                                                              | `false`          | Propagates `disabled: true` via `FieldContext`.                               |
| `required`                 | `boolean`                                                              | `false`          | Shows a required indicator beside the label.                                  |
| `orientation`              | `"vertical" \| "horizontal" \| "responsive"`                           | `"vertical"`     | Label-to-control layout direction.                                            |
| `children`                 | `JSX.Element \| ((describedBy: () => ViewRef \| null) => JSX.Element)` | —                | Child control or render function receiving the description/error ref.         |
| `class`, `style`, `testID` | —                                                                      | —                | Styling and test hooks.                                                       |

### `FieldSetProps`

| Name                                   | Type     | Default | Description                                 |
| -------------------------------------- | -------- | ------- | ------------------------------------------- |
| `legend`                               | `string` | —       | Group title rendered above related fields.  |
| `description`                          | `string` | —       | Optional explanatory copy under the legend. |
| `children`, `class`, `style`, `testID` | —        | —       | Content and styling props.                  |

## Examples

```tsx
import { Field, FieldSet, TextField } from "xshell-ui";

<FieldSet legend="Connection">
  <Field label="Relay host" required error={hostError()}>
    <TextField value={host()} onChange={({ value: v }) => host.set(v)} />
  </Field>
</FieldSet>;
```
