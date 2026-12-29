# ProgressiveBlur

The spec summary for ProgressiveBlur, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0").

## Wraps

NSH primitive `View`.

## Parts

| Part        | What it is                        |
| ----------- | --------------------------------- |
| `container` | The clipped box of the blur bands |
| `content`   | The foreground content, over them |

## Props

See the [reference](../../../docs/reference/progressive-blur.md).

## Looks

- Five bands of doubling blur fade in toward `edge`, with a scrim of the page's color. High contrast draws the scrim alone,
  opaque at the edge.

## Acceptance

1. Renders its edge-fading bands and foreground content.
2. Takes the size its caller gives it when it holds no content.
