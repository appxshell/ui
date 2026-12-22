<!-- Generated from docs/reference/progress.md by `bun run fix`. Do not edit by hand. -->

# Progress

Linear progress bar wrapping `nsh/base` `Progress` (`xshell-ui`).

## Usage

Show determinate completion (0–100%) or indeterminate sweep progress with semantic tones, optional inline label/value header, and screen-reader step announcements.

Search terms: progress bar, loading bar, meter, indeterminate.

## When not to use

| Need                                    | Use instead |
| --------------------------------------- | ----------- |
| Small inline loading icon without track | `Spinner`   |
| Content-shaped layout placeholder       | `Skeleton`  |

## API

### `ProgressProps`

| Name                                             | Type                                                            | Default                   | Description                                                              |
| ------------------------------------------------ | --------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------ |
| `value`                                          | `number`                                                        | `0`                       | Completion percentage clamped to `0..100`.                               |
| `indeterminate`                                  | `boolean`                                                       | `false`                   | Plays theme-configured `pingpong` or `dual` sweep animation.             |
| `tone`                                           | `"accent" \| "info" \| "success" \| "warning" \| "destructive"` | `"accent"`                | Semantic fill color.                                                     |
| `label`                                          | `string`                                                        | —                         | Optional heading drawn above the bar (also names it for screen readers). |
| `showValue`                                      | `boolean`                                                       | `false`                   | Displays formatted value on the trailing side of the header.             |
| `formatValue`                                    | `(value: number) => string`                                     | `` `${Math.round(v)}%` `` | Custom formatter for `showValue`.                                        |
| `accessibilityLabel`, `class`, `style`, `testID` | —                                                               | —                         | Accessibility and styling props.                                         |

## Examples

```tsx
import { Progress } from "xshell-ui";

<Progress label="Syncing keys" value={72} showValue />
<Progress indeterminate tone="info" accessibilityLabel="Connecting" />
```
