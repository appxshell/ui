<!-- Generated from docs/reference/separator.md by `bun run fix`. Do not edit by hand. -->

# Separator

Hairline horizontal or vertical divider wrapping NSH `View` (`xshell-ui`).

## Usage

Draw a line between groups the reader should see as separate: sections, toolbar groups or settings blocks. Between items of one group a gap is enough. It is drawn using the theme's `stroke-hairline` and `line` tokens.

Search terms: divider, rule, hairline, hr.

## When not to use

| Need                              | Use instead          |
| --------------------------------- | -------------------- |
| Blank layout spacing              | Flex `gap-*` classes |
| Separator inside a command `Menu` | `MenuSeparator`      |

## API

### `SeparatorProps`

| Name                       | Type                         | Default        | Description             |
| -------------------------- | ---------------------------- | -------------- | ----------------------- |
| `orientation`              | `"horizontal" \| "vertical"` | `"horizontal"` | Divider axis.           |
| `class`, `style`, `testID` | —                            | —              | Styling and test hooks. |

## Examples

```tsx
import { Separator } from "xshell-ui";

<Separator />
<Separator orientation="vertical" />
```
