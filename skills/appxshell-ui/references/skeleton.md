<!-- Generated from docs/reference/skeleton.md by `bun run fix`. Do not edit by hand. -->

# Skeleton

Content-shaped loading placeholder wrapping NSH `View` (`xshell-ui`).

## Usage

Preserve layout stability while async content loads using pulsing `line`, `rect`, or `circle` placeholders that stop animating under Reduce Motion.

`gallery/recipes/LoadingPage.tsx` in the ui.xshell repository is a page to copy: it waits a moment before it shows placeholders, fades them out as the content fades in, and offers another try when loading fails.

Search terms: shimmer, loading placeholder, skeleton.

## When not to use

| Need                           | Use instead |
| ------------------------------ | ----------- |
| Indeterminate action indicator | `Spinner`   |
| Known completion percentage    | `Progress`  |

## API

### `SkeletonProps`

| Name                       | Type                           | Default               | Description                                                              |
| -------------------------- | ------------------------------ | --------------------- | ------------------------------------------------------------------------ |
| `shape`                    | `"line" \| "rect" \| "circle"` | `"line"`              | Placeholder geometry obeying `controls.cornerCurve`.                     |
| `width`                    | ``number \| `${number}%` ``    | `"100%"`              | Width in points or percentage.                                           |
| `height`                   | `number`                       | line height / `width` | Height in points.                                                        |
| `lines`                    | `number`                       | `1`                   | Stacked text lines when `shape="line"` (last line renders at 70% width). |
| `class`, `style`, `testID` | —                              | —                     | Styling and test hooks.                                                  |

## Examples

```tsx
import { Skeleton } from "xshell-ui";

<Skeleton shape="circle" width={36} />
<Skeleton lines={3} />
```
