<!-- Generated from docs/reference/scroll-edge.md by `bun run fix`. Do not edit by hand. -->

# ScrollEdge

The edge of a scroll view, for controls that float there while content passes under them (`xshell-ui`).

## Usage

- **Make one `createScrollEdges()` per scroll view.** Give its `ref` and `onScroll` to the `Scroll`, and the whole to each
  `ScrollEdge` over it. The edge shows once content passes it, and goes at the end of the content.
- **Put the controls inside.** They stay visible, and content next to them still takes presses.
- **Place it with `absolute` classes,** and give the content the same room as padding. Its height is that of its controls, or
  what its classes say.
- The look comes from the theme: Shell UI and Apple blur the content, WinUI, Material and Ink fade it to the page's color, as every theme
  does under high contrast and where the host cannot blur. iOS 26 draws the system's own effect.
- It shades with the page's color, so use it on `bg-background`, not inside a `Card`.
- Use at most one at each edge. A blurred one counts as 3 of the dozen blurs that Android can draw on a screen.

Search terms: scroll edge, fade, header blur, progressive blur, bottom fade, gradient blur, floating toolbar.

## When not to use

| Need                                   | Use instead                          |
| -------------------------------------- | ------------------------------------ |
| A bar with a divider, or a sidebar     | `Panel` with an `edge`               |
| One control that floats over a picture | The control, with `glass`            |
| A strip whose ends fade out            | `fadingEdgeLength` of NSH's `Scroll` |

## API

### `ScrollEdgeProps`

| Name                       | Type                | Default      | Description                                               |
| -------------------------- | ------------------- | ------------ | --------------------------------------------------------- |
| `scroll`                   | `ScrollEdges`       | — (required) | The scroll view it lies over, from `createScrollEdges()`. |
| `edge`                     | `"top" \| "bottom"` | `"top"`      | Which edge of the scroll view it lies at.                 |
| `children`                 | `JSX.Element`       | —            | The controls that float at the edge.                      |
| `class`, `style`, `testID` | —                   | —            | Position, size and test id.                               |

### `createScrollEdges()`

Returns `ScrollEdges`, the state of one scroll view: `ref` and `onScroll` for the `Scroll`, `view()` with its ref, and
`passed(edge)`, whether content lies beyond that edge.

## Examples

```tsx
import { Scroll, View } from "nsh";
import { Button, createScrollEdges, ScrollEdge, Text } from "xshell-ui";

function Notes() {
  const edges = createScrollEdges();
  return (
    <View class="bg-background relative flex-1">
      <Scroll class="flex-1" ref={edges.ref} onScroll={edges.onScroll} scrollEventThrottle={16}>
        <View class="px-4 pt-14 pb-20">{/* … */}</View>
      </Scroll>
      <ScrollEdge scroll={edges} class="absolute inset-x-0 top-0 h-14 justify-center px-4">
        <Text role="headline">Notes</Text>
      </ScrollEdge>
      <ScrollEdge scroll={edges} edge="bottom" class="absolute inset-x-0 bottom-0 h-20 items-center justify-center">
        <Button glass label="New note" />
      </ScrollEdge>
    </View>
  );
}
```
