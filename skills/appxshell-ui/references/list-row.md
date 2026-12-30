<!-- Generated from docs/reference/list-row.md by `bun run fix`. Do not edit by hand. -->

# ListRow

A row of a list, sidebar or settings page (`ListRow`), and the group that spaces the rows (`ListGroup`) (`xshell-ui`).

## Usage

Show choices or items that stay in view: a sidebar, a list of hosts, a settings page. Put rows in a `ListGroup` inside a `Card`, a `Panel` or a `Sheet`. The group sets the distance to the edge and between rows, so add no margin or padding: a row's text lines up with a heading at `space-container`. The theme marks the `selected` row, with a tint or with a bar at its start.

A row with `onPress` is a button. One without is plain content: it does not answer the pointer, and a `Switch` in `trailing` is all there is to press. A control in `leading` or `trailing` takes its own press and leaves the row's alone; the selected fill still covers the whole row.

For a contact, a file or a message, fill the slots or pass `children`. For a long list, give the rows to NSH `List`, which mounts only those in view. It reuses a row for another item as the list scrolls, so keep what a row remembers (checked, open, a draft) in the data, by the id of its item, not in a signal inside the row. `gallery/recipes/GroupedList.tsx` in the ui.xshell repository is a list of groups to copy.

Search terms: list item, listbox, sidebar item, settings row, cell, contact, menu row.

## When not to use

| Need                                | Use instead              |
| ----------------------------------- | ------------------------ |
| Standalone action button            | `Button`                 |
| Floating command menu item          | `MenuItem` inside `Menu` |
| Choosing a value in a form          | `Select` or `RadioGroup` |
| Items that hold items               | `Tree`                   |
| A row that opens a section under it | `Collapsible`            |

## API

### `ListRowProps`

| Name                                             | Type                     | Default  | Description                                                                                                 |
| ------------------------------------------------ | ------------------------ | -------- | ----------------------------------------------------------------------------------------------------------- |
| `title`                                          | `string`                 | required | First line, and the row's name to a screen reader.                                                          |
| `subtitle`                                       | `string`                 | —        | Second line.                                                                                                |
| `leading`                                        | `JSX.Element`            | —        | Before the text: an icon, a picture, or a control such as a `Checkbox`.                                     |
| `trailing`                                       | `JSX.Element`            | —        | After the text: a value, a `Badge`, a chevron, or a control such as a `Switch`. Several stand side by side. |
| `children`                                       | `JSX.Element`            | —        | Drawn in place of the title and subtitle.                                                                   |
| `selected`                                       | `boolean`                | `false`  | Marks the current item. Needs `onPress`.                                                                    |
| `disabled`                                       | `boolean`                | `false`  | Disables presses and dims to 50%.                                                                           |
| `onPress`                                        | `() => void`             | —        | Runs when pressed. Without it the row is not a button.                                                      |
| `accessibilityLabel`, `class`, `style`, `testID` | —                        | —        | Accessibility and styling props.                                                                            |
| `ref`                                            | `BaseButtonProps["ref"]` | —        | The row's view; focuses it when it takes a press.                                                           |

Other `nsh/base` `Button` props pass through before `ListRow`'s own props.

### `ListGroupProps`

| Name                                             | Type          | Default | Description                      |
| ------------------------------------------------ | ------------- | ------- | -------------------------------- |
| `children`                                       | `JSX.Element` | —       | The rows.                        |
| `accessibilityLabel`, `class`, `style`, `testID` | —             | —       | Accessibility and styling props. |

## Examples

```tsx
import { Badge, Card, Checkbox, Icon, ListGroup, ListRow, Switch } from "xshell-ui";

<ListGroup accessibilityLabel="Folders">
  <ListRow
    title="Inbox"
    leading={<Icon name="prompt" size={14} tone="accent" />}
    trailing={<Badge tone="accent" label="3" />}
    selected={active() === "inbox"}
    onPress={() => active.set("inbox")}
  />
</ListGroup>;

<Card>
  <ListGroup accessibilityLabel="Tasks">
    <ListRow
      title="Draft the notes"
      subtitle="Today"
      leading={
        <Checkbox accessibilityLabel="Draft the notes" checked={done()} onChange={({ checked }) => done.set(checked)} />
      }
      onPress={openTask}
    />
    <ListRow
      title="Sync tasks"
      trailing={
        <Switch accessibilityLabel="Sync tasks" checked={sync()} onChange={({ checked }) => sync.set(checked)} />
      }
    />
  </ListGroup>
</Card>;
```
