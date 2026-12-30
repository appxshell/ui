<!-- Generated from docs/reference/card.md by `bun run fix`. Do not edit by hand. -->

# Card

Group of reading content on the content layer, wrapping NSH `View` (`xshell-ui`).

## Usage

Groups related content, such as a settings block or a summary.

On the page a card is opaque under every theme, so that it is paper to read on; the theme decides its color, edge and shadow.
`variant="soft"` is flat, for a group that should stand back. A card in a `Dialog`, `Sheet`, `Popover`, floating `Panel` or another
card is flat by itself, so the same content fits both places. Take
`glass` only for a card that lies over other content, such as a picture.

Search terms: card, panel, group, container, surface, drop zone.

## When not to use

| Need                                                  | Use instead                                           |
| ----------------------------------------------------- | ----------------------------------------------------- |
| Top bars, sidebars, bottom bars and floating toolbars | `Panel`                                               |
| Content that opens above the page                     | `Dialog`, `AlertDialog`, `Sheet`, `Popover` or `Menu` |
| The window's root background                          | A `View` with `bg-background`                         |
| Spacing without a visible group                       | Flex `gap-*` classes                                  |

## API

### `CardProps`

| Name                                                                                        | Type                                            | Default       | Description                                                                                             |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------- |
| `variant`                                                                                   | `"soft"`                                        | —             | A faint tint without edge or shadow. A card above the page always is.                                   |
| `radius`                                                                                    | `"none" \| "control" \| "container" \| "modal"` | `"container"` | Corner radius preset.                                                                                   |
| `bordered`                                                                                  | `boolean`                                       | `true`        | Draws the edge line, where the theme has one.                                                           |
| `dragValue`, `dragPreview`, `canDrop`, `onDragEnter`, `onDragOver`, `onDragLeave`, `onDrop` | `ViewProps`                                     | —             | In-app drag source and drop zone (`data-dragging:` dims to 40%, `data-drag-over:` highlights the edge). |
| `onFileDragEnter`, `onFileDragLeave`, `onFileDrop`                                          | `ViewProps`                                     | —             | Files and links dropped from the OS.                                                                    |
| `glass`                                                                                     | `boolean \| "clear"`                            | `false`       | Draws the card as glass, which only suits one that lies over other content.                             |
| `class`, `style`, `children`, `accessibilityLabel`, `testID`                                | —                                               | —             | Layout, content and accessibility props.                                                                |

## Examples

```tsx
import { Card, Text } from "xshell-ui";

<Card class="p-(--space-container)">
  <Text role="title">Connection</Text>
  <Text mono>ssh dev@host</Text>
</Card>;
```
