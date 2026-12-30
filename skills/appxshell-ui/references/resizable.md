<!-- Generated from docs/reference/resizable.md by `bun run fix`. Do not edit by hand. -->

# Resizable

Panes whose borders the user can drag (`ResizablePanelGroup`, `ResizablePanel`) (`xshell-ui`).

## Usage

Split a window where the user decides how much room each side gets: a sidebar and its content, an editor and a terminal. The handle between two panes takes the pointer, a finger and the arrow keys. On macOS Tab does not stop at it, so also offer a button or a shortcut that hides the pane.

Give the side pane `fixed` and a `size`, so it keeps its width when the window grows, and leave one pane without either to take the rest. Set `minSize` to the least at which the content still works. Hide a pane with `visible`: the others take its place. The group needs a height from its parent.

Where the colors of the panes already tell them apart, as a sidebar and its content, turn `divider` off: the line shows only under the pointer. Save the sizes from `onResize` to bring the layout back.

It is for a window with room for two panes. On a phone show one at a time, with the app's navigation.

Search terms: resizable, split view, splitter, split pane, sash, drag to resize, sidebar width.

## When not to use

| Need                               | Use instead          |
| ---------------------------------- | -------------------- |
| A pane the user need not resize    | `Panel` with a width |
| A line between groups              | `Separator`          |
| A pane that comes in over the page | `Sheet`              |

## API

### `ResizablePanelGroupProps`

| Name                       | Type                                   | Default                     | Description                                                                  |
| -------------------------- | -------------------------------------- | --------------------------- | ---------------------------------------------------------------------------- |
| `orientation`              | `"horizontal" \| "vertical"`           | `"horizontal"`              | The direction the panels follow each other in.                               |
| `divider`                  | `boolean`                              | `true`                      | Draws the line between panels at rest. Off, it shows only under the pointer. |
| `disabled`                 | `boolean`                              | `false`                     | The sizes can't be changed.                                                  |
| `onResize`                 | `(event: { sizes: number[] }) => void` | —                           | The user moved a handle: the size of every visible panel, in order.          |
| `handleAccessibilityLabel` | `string`                               | localised `"Resize panels"` | What a handle does.                                                          |
| `children`                 | `JSX.Element`                          | —                           | `ResizablePanel`s.                                                           |
| `class`, `style`, `testID` | —                                      | —                           | Styling and test hooks.                                                      |

### `ResizablePanelProps`

| Name                       | Type                                | Default             | Description                                                                   |
| -------------------------- | ----------------------------------- | ------------------- | ----------------------------------------------------------------------------- |
| `size`                     | `number`                            | a share of the rest | Points along the group's direction.                                           |
| `minSize`                  | `number`                            | `100`               | The least it takes.                                                           |
| `maxSize`                  | `number`                            | —                   | The most it takes.                                                            |
| `fixed`                    | `boolean`                           | `false`             | Keeps its size when the window grows. Leave at least one panel that does not. |
| `visible`                  | `boolean`                           | `true`              | Whether it shows. The others take its place while it does not.                |
| `onResize`                 | `(event: { size: number }) => void` | —                   | Its size changed.                                                             |
| `children`                 | `JSX.Element`                       | —                   | The content.                                                                  |
| `class`, `style`, `testID` | —                                   | —                   | Styling and test hooks.                                                       |

## Examples

```tsx
import { Panel, ResizablePanel, ResizablePanelGroup } from "xshell-ui";

<ResizablePanelGroup divider={false} onResize={({ sizes }) => save(sizes)}>
  <ResizablePanel size={240} minSize={180} maxSize={360} fixed>
    <Panel edge="left">
      <Folders />
    </Panel>
  </ResizablePanel>
  <ResizablePanel minSize={320}>
    <Messages />
  </ResizablePanel>
</ResizablePanelGroup>;
```
