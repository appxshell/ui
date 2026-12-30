<!-- Generated from docs/reference/spinner.md by `bun run fix`. Do not edit by hand. -->

# Spinner

Indeterminate activity indicator (`xshell-ui`). `controls.spinnerKind` picks its form: `ring` (an arc in a round track), `spokes` or `arc` (no track).

## Usage

Communicate brief ongoing background activity inline or inside busy buttons. Inherits foreground color automatically inside `Button`/`IconButton` and renders static under Reduce Motion.

Search terms: loader, activity indicator, throbber, spinning ring.

## When not to use

| Need                            | Use instead |
| ------------------------------- | ----------- |
| Known percentage progress       | `Progress`  |
| Page or card layout placeholder | `Skeleton`  |

## API

### `SpinnerProps`

| Name                       | Type                               | Default                               | Description                                                          |
| -------------------------- | ---------------------------------- | ------------------------------------- | -------------------------------------------------------------------- |
| `size`                     | `number`                           | `icon-md` (`16` pointer / `20` touch) | Diameter in points.                                                  |
| `tone`                     | `"neutral" \| "muted" \| "accent"` | inherited or `"accent"`               | Highlight color; omit inside `Button` to inherit button foreground.  |
| `accessibilityLabel`       | `string`                           | localised `"Loading"`                 | Announced once as a polite status region; follows the active locale. |
| `class`, `style`, `testID` | —                                  | —                                     | Styling and test hooks.                                              |

## Examples

```tsx
import { Spinner } from "xshell-ui";

<Spinner />
<Spinner size={14} tone="muted" accessibilityLabel="Connecting" />
```
