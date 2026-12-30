<!-- Generated from docs/reference/field.md by `bun run fix`. Do not edit by hand. -->

# Field

One item of a form: a control with its name, description and error (`Field`, `FieldLabel`, `FieldContent`, `FieldDescription`, `FieldError`), and a group of them (`FieldSet`) (`xshell-ui`).

## Usage

A `Field` holds its parts in the order they are shown:

```text
FieldSet                 related items under one heading
└── Field                one item: invalid, disabled, required, orientation
    ├── FieldLabel       its name
    ├── Input, Select, Switch …
    ├── FieldDescription help
    └── FieldError       what is wrong; shown only with text
```

- **The control takes its name, description, invalid and disabled state from the `Field`.** That holds for `Input`, `Select`, `DateTimeInput`, `ShortcutInput`, `Checkbox`, `CheckboxGroup`, `Switch`, `RadioGroup`, `Slider`, `SegmentedControl` and `ToggleGroup`. An `accessibilityLabel` of the control wins over the `FieldLabel`.
- **Pressing the `FieldLabel` focuses the control,** or toggles a `Checkbox` or `Switch`, when the `Field` holds exactly one and is not disabled.
- **A `FieldError` with text marks the control as invalid** and takes the place of the `FieldDescription`. Without text it shows nothing, so it can stay in the tree: `<FieldError>{error()}</FieldError>`.
- **In a row, the order decides the side:** a `Checkbox` goes before its name, the `Switch` of a setting after it. A name with a description goes in a `FieldContent`, which stacks the two. An `Input` in a row takes its width from its `class`.
- **A `FieldError` is read by the screen reader once as it appears** and when its text changes, so the app does not announce it.
- Checking values and submitting them is up to the app. Check a text field in its `onBlur`, not on each keystroke. `gallery/recipes/FormPage.tsx` in the ui.xshell repository is a form page that keeps clear of the keyboard, to copy.

Every part has to be inside a `Field`. There is no separate label component: NSH has no `htmlFor`, so a name outside a `Field` would belong to nothing.

Search terms: form, form item, label, helper text, validation error, fieldset, legend, setting row.

## When not to use

| Need                                            | Use instead                                  |
| ----------------------------------------------- | -------------------------------------------- |
| Standalone headings or paragraphs outside forms | `Text`                                       |
| A list of settings or tasks                     | `ListGroup` + `ListRow`                      |
| A control without a visible name                | The control alone, with `accessibilityLabel` |

## API

### `FieldProps`

| Name                       | Type                                         | Default      | Description                                                                                          |
| -------------------------- | -------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------- |
| `invalid`                  | `boolean`                                    | `false`      | Marks the control as invalid without a message.                                                      |
| `disabled`                 | `boolean`                                    | `false`      | Disables the control and dims the texts.                                                             |
| `required`                 | `boolean`                                    | `false`      | Shows a star after the name, hidden from assistive tech.                                             |
| `orientation`              | `"vertical" \| "horizontal" \| "responsive"` | `"vertical"` | Direction of the parts; `"responsive"` is horizontal where the window it is in is at least 640 wide. |
| `children`                 | `JSX.Element`                                | —            | The parts and one control.                                                                           |
| `class`, `style`, `testID` | —                                            | —            | Styling and test hooks.                                                                              |

### `FieldLabelProps`, `FieldDescriptionProps`, `FieldErrorProps`

| Name              | Type     | Default  | Description                                                         |
| ----------------- | -------- | -------- | ------------------------------------------------------------------- |
| `children`        | `string` | required | The text. Optional in `FieldError`, which shows nothing without it. |
| `class`, `testID` | —        | —        | Styling and test hooks; `FieldLabel` also takes `style`.            |

### `FieldContentProps`

| Name                       | Type          | Default | Description                                                 |
| -------------------------- | ------------- | ------- | ----------------------------------------------------------- |
| `children`                 | `JSX.Element` | —       | A `FieldLabel` with its `FieldDescription` or `FieldError`. |
| `class`, `style`, `testID` | —             | —       | Styling and test hooks.                                     |

### `FieldSetProps`

| Name                                   | Type     | Default | Description                                                             |
| -------------------------------------- | -------- | ------- | ----------------------------------------------------------------------- |
| `legend`                               | `string` | —       | Heading above the fields, and the name of the group for assistive tech. |
| `description`                          | `string` | —       | Copy under the legend.                                                  |
| `children`, `class`, `style`, `testID` | —        | —       | Content and styling props.                                              |

## Examples

```tsx
import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldSet,
  Input,
  Switch,
} from "xshell-ui";

<FieldSet legend="Connection">
  <Field required>
    <FieldLabel>Relay host</FieldLabel>
    <Input value={host()} onChange={({ value }) => host.set(value)} onBlur={checkHost} />
    <FieldDescription>Without a port</FieldDescription>
    <FieldError>{hostError()}</FieldError>
  </Field>
  <Field orientation="horizontal">
    <Checkbox checked={trusted()} onChange={({ checked }) => trusted.set(checked)} />
    <FieldLabel>Trust this peer</FieldLabel>
  </Field>
  <Field orientation="horizontal">
    <FieldContent>
      <FieldLabel>Relay fallback</FieldLabel>
      <FieldDescription>Used when a direct connection fails</FieldDescription>
    </FieldContent>
    <Switch checked={fallback()} onChange={({ checked }) => fallback.set(checked)} />
  </Field>
</FieldSet>;
```
