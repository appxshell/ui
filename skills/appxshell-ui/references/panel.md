<!-- Generated from docs/reference/panel.md by `bun run fix`. Do not edit by hand. -->

# Panel

A pane of material that lies on a picture or video and holds text and controls (`xshell-ui`).

## Usage

- **`Panel`** is for glass on content: a caption on a photo, playback controls on a video, a block on a colorful page. It is the one
  component whose caller names the material.
- **`cover`** hides more or less of the picture. Check the text on it against the pictures it will lie on.
- Controls inside it draw the theme's own fill, because materials do not stack. Under high contrast it is opaque.

Search terms: panel, glass card, frosted card, overlay on image, media controls, caption, blur, frost, mist, pearl, acrylic, mica.

## When not to use

| Need                                     | Use instead                                      |
| ---------------------------------------- | ------------------------------------------------ |
| Grouping content on a plain page         | `Card`                                           |
| Top bars, sidebars and floating toolbars | `Bar`                                            |
| Content that opens above the page        | `Popover`, `Dialog` or `Sheet`                   |
| One button on a picture                  | `Button` or `IconButton`, with `cover` if needed |

## API

### `PanelProps`

| Name                                                         | Type                                            | Default                  | Description                                                                                                          |
| ------------------------------------------------------------ | ----------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `material`                                                   | `MaterialPreset`                                | the theme's for overlays | `"glass"`, `"glass-clear"`, `"mist"`, `"linen"`, `"frost"`, `"pearl"`, `"acrylic"` or `"mica"`.                      |
| `cover`                                                      | `number`                                        | the material's veil      | How much of what lies behind is covered, `0..1`, in the material's own color. A system material keeps its own frost. |
| `blur`                                                       | `number`                                        | the material's own       | Blur radius in points, `0..60`. ui then draws the material itself, because the system's have no such setting.        |
| `radius`                                                     | `"none" \| "control" \| "container" \| "modal"` | `"container"`            | Corner radius preset.                                                                                                |
| `class`, `style`, `children`, `accessibilityLabel`, `testID` | —                                               | —                        | Layout, content and accessibility props.                                                                             |

## Examples

```tsx
import { Image, View } from "nsh";
import { Button, Panel, Text } from "xshell-ui";

<View class="relative h-80">
  <Image source={cover} class="absolute inset-0" />
  <Panel material="mist" cover={0.6} class="absolute inset-x-4 bottom-4 gap-1 p-4">
    <Text role="title">Harbour at dawn</Text>
    <Button label="Open" onPress={open} />
  </Panel>
</View>;
```
