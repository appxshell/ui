<!-- Generated from docs/reference/progressive-blur.md by `bun run fix`. Do not edit by hand. -->

# ProgressiveBlur

A blur that fades in toward one edge, for content that scrolls out under it (`xshell-ui`).

## Usage

- **At the edge of a scroll view** it replaces a bar with a hard edge: place it over the content with `absolute` classes.
- **On iOS 26** pass the `scrollView` ref, and the system's own scroll edge effect draws it.
- Without children it takes no presses. High contrast draws an opaque edge fade without blur.

Search terms: scroll edge, fade, header blur, bottom fade, gradient blur, mask.

## When not to use

| Need                            | Use instead            |
| ------------------------------- | ---------------------- |
| A title bar, sidebar or toolbar | `Panel` with an `edge` |
| A pane of glass on a picture    | `Panel`                |

## API

### `ProgressiveBlurProps`

| Name                                                         | Type                                     | Default | Description                                                                                                                             |
| ------------------------------------------------------------ | ---------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `edge`                                                       | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | Edge carrying the strongest blur (`"top"` fades downward; `"bottom"` fades upward).                                                     |
| `radius`                                                     | `number`                                 | `20`    | Maximum blur radius in points at the opaque edge (split across 5 doubling bands).                                                       |
| `scrollView`                                                 | `ViewRef`                                | —       | Optional scroll view ref for native iOS 26+ scroll-edge fusion (`ios.scrollEdgeElement`) when `edge` is `"top"` or `"bottom"`.          |
| `scrim`                                                      | `boolean`                                | `true`  | Adds a subtle theme-tinted OKLCH gradient alongside the blur (and an opaque-edge scrim fallback where `backdropFilter` is unsupported). |
| `class`, `style`, `children`, `accessibilityLabel`, `testID` | —                                        | —       | Layout, foreground content, and accessibility props (`pointerEvents: "none"` automatically when `children` is omitted).                 |

## Examples

```tsx
import { ProgressiveBlur } from "xshell-ui";

<ProgressiveBlur edge="bottom" class="absolute inset-x-0 bottom-0 h-20" />;
```
