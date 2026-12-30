<!-- Generated from docs/reference/panel.md by `bun run fix`. Do not edit by hand. -->

# Panel

A title bar, sidebar or bottom bar when docked to an edge, or a free pane for floating tools (`xshell-ui`).

## Usage

- **With an `edge`** it is a title bar, sidebar or bottom bar: square, and a bar has a divider on its content side. A
  sidebar stands out by its color and has that line under high contrast alone.
- **Without one** it is free: a floating toolbar, playback controls on a video, a caption on a photo.
- Docked, it draws the theme's window chrome: translucent over a blur under Shell UI and Apple, solid under WinUI and Material.
  Free, it looks as a popup does: almost opaque, so that it can hold a list or a form. With `glass` it is the host's own glass where the host has one. Use `glass="clear"` on pictures and video only.
- Do not put glass controls in a glass panel: glass does not stack. Under high contrast every panel is opaque.

Search terms: panel, bar, title bar, toolbar, header, sidebar, navigation rail, bottom bar, chrome, glass, frosted, overlay on image, media controls, caption, blur.

## When not to use

| Need                                          | Use instead                                     |
| --------------------------------------------- | ----------------------------------------------- |
| Grouping content on a page                    | `Card`                                          |
| Controls over content that scrolls under them | `ScrollEdge`                                    |
| Switching between views                       | `SegmentedControl`, placed in a `Panel`         |
| Content that opens above the page             | `Popover`, `Dialog` or `Sheet`                  |
| One button or field that floats over the page | `Button`, `IconButton` or `Input`, with `glass` |

## API

### `PanelProps`

| Name                                                         | Type                                            | Default                                | Description                                                                                            |
| ------------------------------------------------------------ | ----------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `edge`                                                       | `"top" \| "bottom" \| "left" \| "right"`        | —                                      | The window edge the panel is docked to. It sets the look only: position the panel with layout classes. |
| `radius`                                                     | `"none" \| "control" \| "container" \| "modal"` | `"container"`, `"none"` with an `edge` | Corner radius preset.                                                                                  |
| `glass`                                                      | `boolean \| "clear"`                            | `false`                                | Draws the pane as the host's own glass where it has one. Without it the pane has the theme's own fill. |
| `class`, `style`, `children`, `accessibilityLabel`, `testID` | —                                               | —                                      | Layout, content and accessibility props.                                                               |

## Examples

```tsx
import { Image, View } from "nsh";
import { Icon, IconButton, Panel, Text } from "xshell-ui";

<Panel edge="top" class="flex-row items-center justify-between px-3 py-2">
  <Text role="title">Sessions</Text>
  <IconButton accessibilityLabel="Search" icon={<Icon name="search" />} />
</Panel>;

<Panel edge="left" class="w-60 p-3">
  <Text role="label">Hosts</Text>
</Panel>;

<View class="relative h-80">
  <Image source={photo} class="absolute inset-0" />
  <Panel glass="clear" class="absolute inset-x-4 bottom-4 gap-1 p-4">
    <Text role="title">Harbour at dawn</Text>
  </Panel>
</View>;
```
