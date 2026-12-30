# Collapsible

The spec summary for Collapsible, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0").

## Wraps

nsh/base `Collapsible`, `CollapsibleTrigger` and `CollapsibleContent`. The trigger looks like a ListRow, with a chevron at its end.

## Parts

| Part        | What it is                              |
| ----------- | --------------------------------------- |
| `container` | The row and the content under it        |
| `content`   | What opens, at the text edge of the row |

## Props

The props are in [collapsible.md](../../../docs/reference/collapsible.md).

## Looks

- The chevron turns as it opens, with the motion of the theme; under Reduce Motion it does not turn over time.
- The row looks and answers as a ListRow does.

## Acceptance

1. A press opens and closes the content, which keeps its state.
2. Shows its content at first with defaultOpen.
3. A controlled one asks, and the app decides.
4. Can be disabled.
