<!-- Generated from docs/reference/collapsible.md by `bun run fix`. Do not edit by hand. -->

# Collapsible

One block of content that a row opens and closes in place (`Collapsible`) (`xshell-ui`).

## Usage

Hide what most people do not need now, on the page where it belongs: advanced settings, the details of an error, a section of a long form. The row stays, and what follows moves down as the content opens. The content keeps its state while it is closed, so nothing typed in it is lost.

Name the content in `title`, not the action: "Advanced", not "Show advanced". Don't hide what the user must see: a required field, an error, a warning. When something in a closed one is wrong, open it.

It keeps its own state. Set `open` and `onOpenChange` only when something else opens it too.

Search terms: collapsible, disclosure, accordion, expander, details, show more, foldable section.

## When not to use

| Need                              | Use instead         |
| --------------------------------- | ------------------- |
| Items with items of their own     | `Tree`              |
| Switching between views of a page | `SegmentedControl`  |
| A few details beside a control    | `Popover`           |
| A task of its own                 | `Dialog` or `Sheet` |

## API

### `CollapsibleProps`

| Name                       | Type                                 | Default  | Description                                               |
| -------------------------- | ------------------------------------ | -------- | --------------------------------------------------------- |
| `title`                    | `string`                             | required | The row that opens and closes the content.                |
| `subtitle`                 | `string`                             | —        | Second line of the row.                                   |
| `leading`                  | `JSX.Element`                        | —        | Before the title: an icon.                                |
| `open`                     | `boolean`                            | —        | Whether the content shows, when the app keeps it.         |
| `defaultOpen`              | `boolean`                            | `false`  | Whether it shows at first.                                |
| `onOpenChange`             | `(event: { open: boolean }) => void` | —        | The user pressed the row.                                 |
| `disabled`                 | `boolean`                            | `false`  | The row takes no press.                                   |
| `children`                 | `JSX.Element`                        | —        | The content.                                              |
| `class`, `style`, `testID` | —                                    | —        | Styling and test hooks. The row takes `<testID>-trigger`. |

## Examples

```tsx
import { Collapsible, Field, FieldLabel, Input } from "xshell-ui";

<Collapsible title="Advanced" subtitle="Port and proxy">
  <Field>
    <FieldLabel>Port</FieldLabel>
    <Input defaultValue="8443" />
  </Field>
</Collapsible>;
```
