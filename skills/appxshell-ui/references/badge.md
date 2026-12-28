<!-- Generated from docs/reference/badge.md by `bun run fix`. Do not edit by hand. -->

# Badge

Static status indicator pill wrapping NSH `View` and `Text` (`xshell-ui`).

## Usage

Display short statuses, categories, or numeric counters beside headings, list rows, or toolbar items.

Search terms: tag, pill, chip, status, counter, label.

## When not to use

| Need                                | Use instead                             |
| ----------------------------------- | --------------------------------------- |
| Clickable filter or toggleable chip | `Toggle` / `ToggleGroup`                |
| Long explanatory text               | `Text` (`role="detail"` or `"caption"`) |

## API

### Props (`BadgeProps`)

| Name                 | Type                                                                         | Default     | Description                                                                                                       |
| -------------------- | ---------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------- |
| `label`              | `string`                                                                     | required    | Short status word, category, or count.                                                                            |
| `variant`            | `"soft" \| "solid"`                                                          | `"soft"`    | Surface treatment: subtle tinted fill or solid semantic fill.                                                     |
| `cover`              | `number`                                                                     | —           | How much of what lies behind is covered, `0..1`. Left out, the default of its kind. A `"solid"` badge ignores it. |
| `tone`               | `"neutral" \| "accent" \| "info" \| "success" \| "warning" \| "destructive"` | `"neutral"` | Semantic color tone.                                                                                              |
| `tabular`            | `boolean`                                                                    | `true`      | Uses equal-width tabular numerals for live counts.                                                                |
| `class`              | `string`                                                                     | —           | Extra Tailwind classes appended to container.                                                                     |
| `style`              | `StyleProp<ViewStyle>`                                                       | —           | Inline style overrides.                                                                                           |
| `accessibilityLabel` | `string`                                                                     | `label`     | Custom accessible name.                                                                                           |
| `testID`             | `string`                                                                     | —           | Test selector id.                                                                                                 |

## Examples

```tsx
import { Badge } from "xshell-ui";

<Badge label="Direct · 12 ms" tone="success" />
<Badge label="Beta" tone="accent" />
<Badge label="3" variant="solid" tone="destructive" />
```
