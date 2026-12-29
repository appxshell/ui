<!-- Generated from docs/reference/panel.md by `bun run fix`. Do not edit by hand. -->

# Panel

A pane of material: a title bar or sidebar when docked to an edge, or a free pane for floating tools and for text on a picture (`xshell-ui`).

## Usage

- **With an `edge`** it is window chrome: a title bar, sidebar or bottom bar in the theme's material for bars or for sidebars, square. A
  bar has a divider on its content side; a sidebar stands out by its color and has that line under high contrast alone. Name no `material` there, so that the bar follows the theme.
- **A sidebar right on the window** takes `overWindow`: it then shows the window's backdrop, as system sidebars do, and draws its
  own material where there is none. Give the window `windowProps()`, and paint nothing behind the panel but the root's `bg-background`
  while `windowBackdrop()` is `"none"`. Leave it out for a panel inside a page or a card.
- **Without one** it is free, in the same material: a floating toolbar, a caption on a photo, playback controls on a video, a block on a colorful
  page. On a picture its caller may name the `material`; it is the one component that takes one.
- **Adjust the material** with `intensity` (how thick it is), `cover` (how much of the picture it hides), `tint` (the color
  that hides it) and `blur`. Left out, each keeps what the material or its scope has. Check the text on it against the
  pictures it will lie on: `tint` does not change the color of the text.
  ui draws an adjusted panel itself, in CSS or WGSL, because the system's materials take none of these amounts.
- Controls inside it draw the theme's own fill, because materials do not stack. Under high contrast it is opaque.

Search terms: panel, bar, title bar, toolbar, header, sidebar, navigation rail, bottom bar, chrome, glass card, frosted card, overlay on image, media controls, caption, blur, tint, intensity, custom material, frost, mist, pearl, acrylic, mica.

## When not to use

| Need                                    | Use instead                                       |
| --------------------------------------- | ------------------------------------------------- |
| Grouping content on a plain page        | `Card`                                            |
| Content that fades out at a scroll edge | `ProgressiveBlur`                                 |
| Switching between views                 | `Tabs` or `SegmentedControl`, placed in a `Panel` |
| Content that opens above the page       | `Popover`, `Dialog` or `Sheet`                    |
| One button on a picture                 | `Button` or `IconButton`, with `cover` if needed  |

## API

### `PanelProps`

| Name                                                         | Type                                            | Default                                | Description                                                                                                                                                                                             |
| ------------------------------------------------------------ | ----------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `edge`                                                       | `"top" \| "bottom" \| "left" \| "right"`        | —                                      | The window edge the panel is docked to. It sets the look only: position the panel with layout classes.                                                                                                  |
| `overWindow`                                                 | `boolean`                                       | `false`                                | The panel lies right on the window, with nothing painted behind it: it shows the window's backdrop, and its own material where there is none. A `material` or an amount you name is drawn all the same. |
| `material`                                                   | `MaterialPreset`                                | the theme's for window chrome          | `"glass"`, `"glass-clear"`, `"mist"`, `"frost"`, `"pearl"`, `"acrylic"`, `"linen"` or `"mica"`.                                                                                                         |
| `intensity`                                                  | `MaterialIntensityValue`                        | its `MaterialScope`'s, or the app's    | Thickness: a tier or `0..1`.                                                                                                                                                                            |
| `cover`                                                      | `number`                                        | the material's veil                    | How much of what lies behind is covered, `0..1`, in the material's own color.                                                                                                                           |
| `tint`                                                       | `string`                                        | the material's own color               | Color of what `cover` lays over the picture: a CSS color such as `oklch(...)`, or `var(--info)`. `cover` sets its opacity, or without one the material's own density; an alpha in the color is ignored. |
| `blur`                                                       | `number`                                        | the material's own                     | Blur radius in points, `0..60`.                                                                                                                                                                         |
| `radius`                                                     | `"none" \| "control" \| "container" \| "modal"` | `"container"`, `"none"` with an `edge` | Corner radius preset.                                                                                                                                                                                   |
| `class`, `style`, `children`, `accessibilityLabel`, `testID` | —                                               | —                                      | Layout, content and accessibility props.                                                                                                                                                                |

## Examples

```tsx
import { colorScheme, Image, View } from "nsh";
import { Button, Icon, IconButton, Panel, Text } from "xshell-ui";

<Panel edge="top" class="flex-row items-center justify-between px-3 py-2">
  <Text role="title">Sessions</Text>
  <IconButton accessibilityLabel="Search" icon={<Icon name="search" />} />
</Panel>;

<Panel edge="left" overWindow class="w-60 p-3">
  <Text role="label">Hosts</Text>
</Panel>;

<View class="relative h-80">
  <Image source={cover} class="absolute inset-0" />
  <Panel material="mist" cover={0.6} class="absolute inset-x-4 bottom-4 gap-1 p-4">
    <Text role="title">Harbour at dawn</Text>
    <Button label="Open" onPress={open} />
  </Panel>
</View>;

<Panel
  material="acrylic"
  intensity={0.7}
  cover={0.6}
  tint={colorScheme() === "dark" ? "oklch(0.32 0.06 250)" : "oklch(0.88 0.07 250)"}
  blur={24}
  class="p-4"
>
  <Text role="label">Now playing</Text>
</Panel>;
```
