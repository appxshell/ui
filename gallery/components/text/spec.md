# Text

The spec summary for Text, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0") and
[foundations.md](../../../docs/design/foundations.md) ("Typography and type scale").

## Wraps

NSH primitive `Text`. Text is the one atom that reads the 7-step type scale and semantic text tones.

## Parts

| Part   | What it is                                          |
| ------ | --------------------------------------------------- |
| `text` | The rendered text run: role size, line height, tone |

## Props

| Prop                 | Type                                                                                    | Default     |
| -------------------- | --------------------------------------------------------------------------------------- | ----------- |
| `role`               | `"caption" \| "detail" \| "body" \| "label" \| "title" \| "headline" \| "display"`      | `"body"`    |
| `tone`               | `"neutral" \| "muted" \| "accent" \| "destructive" \| "info" \| "success" \| "warning"` | `"neutral"` |
| `mono`               | `boolean`                                                                               | `false`     |
| `tabular`            | `boolean`                                                                               | `false`     |
| `headingLevel`       | `1 \| 2 \| 3 \| 4 \| 5 \| 6`                                                            | none        |
| `numberOfLines`      | `number`                                                                                | none        |
| `children`           | `JSX.Element`                                                                           | none        |
| `accessibilityLabel` | `string`                                                                                | none        |
| `testID`             | `string`                                                                                | none        |

## Looks

- Each role reads `text-<role>` and `text-<role>--line-height`.
- `label` applies `font-weight-label`; `title`, `headline` and `display` apply `font-weight-title` and `tracking-title`.
- `mono` switches from `font-sans` to `font-mono`.
- `tabular` sets `fontVariant: ["tabular-nums"]`.

## Acceptance

1. Renders body text by default and shows its content.
2. `headingLevel` reports a heading role at the given level.
3. Larger type roles (`display` vs `caption`) produce larger rendered heights.
4. `tone="muted"` draws a different color than `tone="default"`.
5. Pointer and touch sizing adjust the body step as specified.
