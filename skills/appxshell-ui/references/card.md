<!-- Generated from docs/reference/card.md by `bun run fix`. Do not edit by hand. -->

# Card

Opaque group of reading content on the content layer, or a recessed well inside one, wrapping NSH `View` (`xshell-ui`).

## Usage

- **`variant="default"`** groups related content, such as a settings block or a summary.
- **`variant="inset"`** draws a recessed muted well inside a card, such as a code block or a preview area.

A card is always opaque, in every theme, so text on it stays legible. It takes no material; for a block of glass on a picture use
`Panel`. The window's root
background is no card: give the root `View` the class `bg-layer-base-bg`.

Search terms: card, panel, group, well, inset, container, surface, drop zone.

## When not to use

| Need                                                  | Use instead                            |
| ----------------------------------------------------- | -------------------------------------- |
| A block of glass on a picture or video                | `Panel`                                |
| Top bars, sidebars, bottom bars and floating toolbars | `Bar`                                  |
| Content that opens above the page                     | `Dialog`, `Sheet`, `Popover` or `Menu` |
| The window's root background                          | A `View` with `bg-layer-base-bg`       |
| Spacing without a visible group                       | Flex `gap-*` classes                   |

## API

### `CardProps`

| Name                                                                                        | Type                                            | Default       | Description                                                                                             |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------- |
| `variant`                                                                                   | `"default" \| "inset"`                          | `"default"`   | Content group, or recessed muted well.                                                                  |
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
  <Card variant="inset" class="mt-3 p-3">
    <Text mono>ssh dev@host</Text>
  </Card>
</Card>;
```
