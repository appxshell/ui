# Separator

The spec summary for Separator, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0") and
[foundations.md](../../../docs/design/foundations.md) ("Concentric corners and hairlines").

## Wraps

NSH primitive `View` with `role="separator"`.

## Parts

| Part   | What it is                      |
| ------ | ------------------------------- |
| `line` | The horizontal or vertical rule |

## Props

| Prop          | Type                         | Default        |
| ------------- | ---------------------------- | -------------- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` |
| `testID`      | `string`                     | none           |

## Looks

- Uses `stroke-hairline` (1 pt under Shell UI, 0.5 pt under Apple) and `bg-line`.

## Acceptance

1. Renders a non-focusable hairline divider (`role="none"` until NSH adds `"separator"` to `AccessibilityRole`).
2. Horizontal separator spans width with hairline height (1 pt under Shell UI, 0.5 pt under Apple).
3. Vertical separator takes hairline width.
