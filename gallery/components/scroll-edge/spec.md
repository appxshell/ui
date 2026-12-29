# ScrollEdge

The spec summary for ScrollEdge, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0").

## Wraps

NSH primitive `View`, with iOS 26's scroll edge effect where there is one.

## Parts

| Part        | What it is                                       |
| ----------- | ------------------------------------------------ |
| `container` | The box the app places, which holds the controls |
| `shade`     | What lies over the content, behind the controls  |

## Props

See the [reference](../../../docs/reference/scroll-edge.md).

## Looks

- A theme whose `chrome` layer has a `filter` blurs: three bands, each twice as strong as the one further in, under a veil of
  the page's color. Any other theme, high contrast and a host that cannot blur fade to the page's color.
- It appears and goes with an opacity transition, which honors Reduce Motion.

## Acceptance

1. The top edge shows once content has passed it, and the bottom one until the end is reached.
2. Content under an edge without controls takes presses.
3. It blurs under a theme that blurs its chrome, and is one fade under any other and under high contrast.
