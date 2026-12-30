<!-- Generated from docs/reference/icon.md by `bun run fix`. Do not edit by hand. -->

# Icon

Canvas-drawn vector icon (`Icon`) and built-in path catalog (`ICON_PATHS`) (`xshell-ui`).

## Usage

Render crisp stroke icons that scale with pointer/touch `icon-md` tokens and automatically inherit the label color (`primary-foreground`, `destructive-foreground`, etc.) when placed inside `Button` or `IconButton`, or given as a function to a segment of `SegmentedControl`.

Search terms: glyph, svg, symbol, vector, icon.

## When not to use

| Need                       | Use instead |
| -------------------------- | ----------- |
| Raster images              | NSH `Image` |
| The picture of a person    | `Avatar`    |
| Spinning loading indicator | `Spinner`   |

## API

### `IconProps`

| Name                       | Type                                                                                                 | Default                               | Description                                                                                                                                                                                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                     | `IconName` (`keyof typeof ICON_PATHS`)                                                               | —                                     | Built-in glyph name (`check`, `x`, `plus`, `search`, `settings`, `sparkles`, `shield`, `prompt`, `clock`, `info`, `alert`, `monitor`, `smartphone`, `sun`, `moon`, `chevron-down`, `chevron-right`, `chevron-left`, `external-link`, `pipette`, `eye`, `eye-off`, etc.). |
| `paths`                    | `readonly IconPrimitive[]`                                                                           | —                                     | Custom 24×24 vector primitives (overrides `name`).                                                                                                                                                                                                                       |
| `size`                     | `number`                                                                                             | `icon-md` (`16` pointer / `20` touch) | Side length in points.                                                                                                                                                                                                                                                   |
| `tone`                     | `"neutral" \| "muted" \| "accent" \| "inverse" \| "info" \| "success" \| "warning" \| "destructive"` | inherited or `"neutral"`              | Semantic stroke color. Omit inside `Button`, `IconButton` and `SegmentedControl` so it inherits their label color.                                                                                                                                                       |
| `strokeWidth`              | `number`                                                                                             | `2.25` (`<= 14pt`) / `2`              | Stroke thickness in 24-unit coordinate space.                                                                                                                                                                                                                            |
| `accessibilityLabel`       | `string`                                                                                             | —                                     | When provided, reports `role="image"`; otherwise remains decorative.                                                                                                                                                                                                     |
| `class`, `style`, `testID` | —                                                                                                    | —                                     | Styling and test hooks.                                                                                                                                                                                                                                                  |

## Examples

```tsx
import { Button, Icon } from "xshell-ui";

<Icon name="shield" tone="success" />
<Button variant="primary" label="New" icon={<Icon name="plus" size={14} />} />
```
