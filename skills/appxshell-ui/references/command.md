<!-- Generated from docs/reference/command.md by `bun run fix`. Do not edit by hand. -->

# Command

A search field over a list of actions (`Command`) (`xshell-ui`).

## Usage

Let people who know what they want run it from the keyboard: the actions of the app, its pages, the last files. Typing narrows the list by `label` and `keywords`, the arrow keys move, Return runs the item.

It stands on its own on a page, or in an overlay: in a `Dialog` it is a command palette, in a `Popover` a list to pick from. In an overlay set `autoFocus`, close the overlay in `onSelect`, and close it in `onCancel` too, which runs on Escape when nothing is typed.

It must not be the only way to an action: it is quick for those who know the name, and invisible to the others. `shortcut` shows the keys of an item; the app binds them.

Search terms: command palette, command menu, spotlight, quick open, launcher, cmdk, search actions.

## When not to use

| Need                            | Use instead            |
| ------------------------------- | ---------------------- |
| A few actions on one thing      | `Menu`                 |
| Choosing a value in a form      | `Combobox` or `Select` |
| Searching the content of a page | `Input` over the list  |

## API

### `CommandProps`

| Name                       | Type                                 | Default                  | Description                                                                 |
| -------------------------- | ------------------------------------ | ------------------------ | --------------------------------------------------------------------------- |
| `items`                    | `readonly CommandOption[]`           | required                 | The actions.                                                                |
| `onSelect`                 | `(event: { id: string }) => void`    | —                        | The user chose an item, by a press or Return.                               |
| `query`                    | `string`                             | —                        | What is typed, when the app keeps it.                                       |
| `onQueryChange`            | `(event: { query: string }) => void` | —                        | The user typed.                                                             |
| `filterable`               | `boolean`                            | `true`                   | Off, every item shows whatever is typed: the app searches and sets `items`. |
| `loading`                  | `boolean`                            | `false`                  | The app is searching.                                                       |
| `placeholder`              | `string`                             | localised `"Search…"`    | Shown while nothing is typed.                                               |
| `emptyText`                | `string`                             | localised `"No matches"` | Shown while nothing matches.                                                |
| `autoFocus`                | `boolean`                            | `false`                  | The search field takes the focus when it shows.                             |
| `onCancel`                 | `() => void`                         | —                        | Escape was pressed with nothing typed: close what holds it.                 |
| `footer`                   | `JSX.Element`                        | —                        | Under the list: a hint about the keys, a count.                             |
| `accessibilityLabel`       | `string`                             | required                 | What the list holds: "Commands".                                            |
| `ref`                      | `CommandRef`                         | —                        | Focuses the search field; highlights an item.                               |
| `class`, `style`, `testID` | —                                    | —                        | Styling and test hooks.                                                     |

### `CommandOption`

| Name       | Type                | Default  | Description                                                             |
| ---------- | ------------------- | -------- | ----------------------------------------------------------------------- |
| `id`       | `string`            | required | Names it in `onSelect`.                                                 |
| `label`    | `string`            | required | What it does: "New file".                                               |
| `icon`     | `() => JSX.Element` | —        | Before the label. It takes the color of the row.                        |
| `keywords` | `readonly string[]` | —        | Other words that find it.                                               |
| `group`    | `string`            | —        | The heading it is under. Keep the items of a group together.            |
| `shortcut` | `string`            | —        | The keys that do the same, as `nsh/keymap` names them: `"mod+shift+p"`. |
| `checked`  | `boolean`           | `false`  | It is the one in effect: the current theme.                             |
| `disabled` | `boolean`           | `false`  | It can't be chosen.                                                     |

## Examples

```tsx
import { Command, Dialog, Icon } from "xshell-ui";

<Dialog title="Commands" open={open()} onOpenChange={(event) => open.set(event.open)}>
  <Command
    autoFocus
    accessibilityLabel="Commands"
    items={[
      { id: "new", label: "New file", group: "File", shortcut: "mod+n", icon: () => <Icon name="plus" size={14} /> },
      { id: "dark", label: "Dark theme", group: "View", keywords: ["night"], checked: dark() },
    ]}
    onSelect={({ id }) => {
      open.set(false);
      run(id);
    }}
    onCancel={() => open.set(false)}
  />
</Dialog>;
```
