<!-- Generated from docs/reference/card.md by `bun run fix`. Do not edit by hand. -->

# Card

Group of reading content on the content layer, wrapping NSH `View` (`xshell-ui`).

## Usage

Groups related content, such as a settings block or a summary.

The theme picks the material: Shell UI's cards are `mica`, nearly opaque with a trace of the color behind them, at any
`Preferences.material.intensity`. Those of the other themes are solid, and so is every card under high contrast, inside
another material and where the host cannot blur. Shell UI's cards also cast a soft shadow, except inside another material. A card takes no `material` prop, so use `Panel` for a block on a picture.
The window's root background is no card: see [theme](theme.md).

Search terms: card, panel, group, container, surface, drop zone.

## When not to use

| Need                                                  | Use instead                                         |
| ----------------------------------------------------- | --------------------------------------------------- |
| A block of glass on a picture or video                | `Panel`                                             |
| Top bars, sidebars, bottom bars and floating toolbars | `Panel`                                             |
| Content that opens above the page                     | `Dialog`, `Sheet`, `Popover` or `Menu`              |
| The window's root background                          | `windowProps()` and a `View`, see [theme](theme.md) |
| Spacing without a visible group                       | Flex `gap-*` classes                                |

## API

### `CardProps`

| Name                                                                                        | Type                                            | Default       | Description                                                                                             |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------- |
| `radius`                                                                                    | `"none" \| "control" \| "container" \| "modal"` | `"container"` | Corner radius preset.                                                                                   |
| `bordered`                                                                                  | `boolean`                                       | `true`        | Draws the edge line.                                                                                    |
| `dragValue`, `dragPreview`, `canDrop`, `onDragEnter`, `onDragOver`, `onDragLeave`, `onDrop` | `ViewProps`                                     | —             | In-app drag source and drop zone (`data-dragging:` dims to 40%, `data-drag-over:` highlights the edge). |
| `onFileDragEnter`, `onFileDragLeave`, `onFileDrop`                                          | `ViewProps`                                     | —             | Files and links dropped from the OS.                                                                    |
| `class`, `style`, `children`, `accessibilityLabel`, `testID`                                | —                                               | —             | Layout, content and accessibility props.                                                                |

## Examples

```tsx
import { Card, Text } from "xshell-ui";

<Card class="p-(--space-container)">
  <Text role="title">Connection</Text>
  <Text mono>ssh dev@host</Text>
</Card>;
```
