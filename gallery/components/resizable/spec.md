# Resizable

The spec summary for ResizablePanelGroup and ResizablePanel, as growth rule 3 asks. The design spec's row is in
[components.md](../../../docs/design/components.md) ("Atoms v0").

## Wraps

nsh/base `ResizablePanelGroup` and `ResizablePanel`, which measure the panels and move the handle by pointer, finger and arrow keys.

## Parts

| Part     | What it is                       |
| -------- | -------------------------------- |
| `group`  | The panels, in a row or a column |
| `panel`  | One panel; clips its content     |
| `handle` | The line between two panels      |

## Props

The props are in [resizable.md](../../../docs/reference/resizable.md).

## Looks

- At rest the line is a hairline in `line`, or not drawn without `divider`.
- Under the pointer it is a faint `foreground`, dragged a stronger one, and with the keyboard's focus `muted-foreground`. It is never the main color, which marks a choice.

## Acceptance

1. A drag of the handle resizes the panels within their limits.
2. The others take the place of a hidden panel.
