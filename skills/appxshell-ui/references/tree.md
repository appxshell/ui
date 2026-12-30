<!-- Generated from docs/reference/tree.md by `bun run fix`. Do not edit by hand. -->

# Tree

Items with items under them, which open and close (`Tree`) (`xshell-ui`).

## Usage

Show a hierarchy the user moves around in: files and folders, the outline of a document, the layers of a drawing. A press makes an item the current one, and opens or closes a folder. The arrow keys move, open and close.

`onSelectedChange` follows the current item, also as the arrow keys pass over the rows, so show a preview from it. `onAction` is the user opening an item, by a double press or Return: open the file there.

Give it a height, or `flex-1` in a parent that has one: its rows scroll, and only those in view are drawn. For a folder whose content is not loaded yet set `expandable`, load it in `onExpandedChange`, and set `items`.

Search terms: tree, tree view, file explorer, outline, hierarchy, nested list, folders.

## When not to use

| Need                   | Use instead                |
| ---------------------- | -------------------------- |
| A list with one level  | `ListRow` in a `ListGroup` |
| One section that folds | `Collapsible`              |
| Actions with a submenu | `Menu` with a `Submenu`    |

## API

### `TreeProps`

| Name                       | Type                                      | Default                  | Description                                                                       |
| -------------------------- | ----------------------------------------- | ------------------------ | --------------------------------------------------------------------------------- |
| `items`                    | `readonly TreeItem[]`                     | required                 | The items at the top, each with those under it.                                   |
| `expanded`                 | `readonly string[]`                       | —                        | The ids of the open items, when the app keeps them.                               |
| `defaultExpanded`          | `readonly string[]`                       | —                        | The items open at first.                                                          |
| `onExpandedChange`         | `(event: { expanded: string[] }) => void` | —                        | An item opened or closed.                                                         |
| `selected`                 | `string \| null`                          | —                        | The id of the current item, when the app keeps it; `null` for none.               |
| `defaultSelected`          | `string \| null`                          | —                        | The current item at first.                                                        |
| `onSelectedChange`         | `(event: { selected: string }) => void`   | —                        | The current item changed, also as the arrow keys pass over the rows.              |
| `onAction`                 | `(event: { id: string }) => void`         | —                        | The user opened an item: a double press, or Return on one without children.       |
| `leading`, `trailing`      | `(entry: TreeEntry) => JSX.Element`       | —                        | Before the label of a row: an icon. After it: a count, a `Badge`.                 |
| `header`                   | `JSX.Element`                             | —                        | Above the rows, and scrolls with them.                                            |
| `emptyText`                | `string`                                  | localised `"No matches"` | Shown while there are no rows.                                                    |
| `disabled`                 | `boolean`                                 | `false`                  | Takes no press and no key.                                                        |
| `accessibilityLabel`       | `string`                                  | required                 | What the tree holds: "Files".                                                     |
| `ref`                      | `TreeRef`                                 | —                        | Focuses the tree; `revealItem(id)` opens what is above an item and scrolls to it. |
| `class`, `style`, `testID` | —                                         | —                        | Styling and test hooks.                                                           |

`TreeItem` is `{ id, label, children?, expandable?, disabled? }`. `TreeEntry`, what a row shows, is `{ id, label, depth, folder, disabled }`.

## Examples

```tsx
import { Badge, Tree } from "xshell-ui";

<Tree
  class="flex-1"
  accessibilityLabel="Files"
  defaultExpanded={["src"]}
  items={[
    { id: "src", label: "src", children: [{ id: "main", label: "main.tsx" }] },
    { id: "readme", label: "README.md" },
  ]}
  trailing={(entry) => (changed(entry.id) ? <Badge tone="warning" label="M" /> : null)}
  onSelectedChange={({ selected }) => preview(selected)}
  onAction={({ id }) => openFile(id)}
/>;
```
