<!-- Generated from docs/reference/text.md by `bun run fix`. Do not edit by hand. -->

# Text

Typography atom on the 7-step type scale wrapping NSH `Text` (`xshell-ui`).

## Usage

Render copy with theme-calibrated size, line height, font weight, CJK fallback, semantic color tone, monospace font, tabular numerals, or accessible heading levels.

Search terms: typography, heading, label, body, caption, mono, tabular.

## When not to use

| Need           | Use instead |
| -------------- | ----------- |
| Clickable link | `Link`      |
| Status pill    | `Badge`     |

## API

### `TextProps`

| Name                                                         | Type                                                                                    | Default      | Description                                                                                 |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------- |
| `role`                                                       | `"caption" \| "detail" \| "body" \| "label" \| "title" \| "headline" \| "display"`      | `"body"`     | Type scale step.                                                                            |
| `tone`                                                       | `"neutral" \| "muted" \| "accent" \| "destructive" \| "info" \| "success" \| "warning"` | `"neutral"`  | Semantic ink color.                                                                         |
| `mono`                                                       | `boolean`                                                                               | `false`      | Switches to the theme's monospace font stack.                                               |
| `tabular`                                                    | `boolean`                                                                               | `false`      | Enables equal-width `tabular-nums` for live counters and timestamps.                        |
| `selectable`                                                 | `boolean`                                                                               | `false`      | Allows selecting and copying text with the active theme's `selectionColor`.                 |
| `headingLevel`                                               | `1 \| 2 \| 3 \| 4 \| 5 \| 6`                                                            | —            | Announces as a heading of the given level for screen readers.                               |
| `numberOfLines`                                              | `number`                                                                                | —            | Caps visible lines with truncation.                                                         |
| `textOverflow`                                               | `"ellipsis" \| "ellipsis-start" \| "ellipsis-middle" \| "clip"`                         | `"ellipsis"` | Truncation strategy when `numberOfLines` clips the text (e.g. `"ellipsis-middle"`).         |
| `maxFontSizeMultiplier`                                      | `number`                                                                                | role cap     | Caps Dynamic Type scaling (`1.4` for `"display"`, `1.5` for `"headline"`, uncapped others). |
| `children`, `accessibilityLabel`, `class`, `style`, `testID` | —                                                                                       | —            | Content, accessibility, and styling props.                                                  |

## Examples

```tsx
import { Text } from "xshell-ui";

<Text role="headline" headingLevel={1}>Connections</Text>
<Text role="caption" mono tabular tone="muted">14 ms · ed25519:7f3a</Text>
```
