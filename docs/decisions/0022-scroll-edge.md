# 0022 ScrollEdge replaces ProgressiveBlur, and components set no platform backdrop

2026-12-29. Accepted.

## Context

ProgressiveBlur named a means, a blur, and left the rest to the app: when it shows, what a theme without blur draws, and which
of `radius` and `scrim` suit. The showcase faded in its title bar with code of its own. `edgeFadeMask` had no user, and NSH's
`Scroll` has `fadingEdgeLength`. NSH also offers materials of the system, per view and per window, with no rule for their use.

## Decision

1. **ScrollEdge is named for the place:** controls that float at the edge of a scroll view. It holds them, so its
   height is theirs.
2. **`createScrollEdges()` joins it to the scroll view,** for when to show. The app computes nothing.
3. **The theme decides through its `chrome` layer:** a blur where that has a `filter`, else a fade to the page's color. There is no
   token, `radius` or `scrim`.
4. **Three bands of blur, not five.** Each is drawn every frame, and Android has room for about a dozen on a screen.
5. **Only `top` and `bottom`.** `edgeFadeMask` is gone: `fadingEdgeLength` fades the ends of a strip.
6. **Components set no `macos` or `windows` backdrop.** Each draws one platform, and the macOS one covers glass and blur. An app that
   wants the desktop to show through uses `backdrop` of NSH's `Window`, which every desktop maps to its own material.

## Turned down

- iOS 26's own effect (`scrollEdgeElement`), used at first: it takes its shape from the controls, so a bar with only a title had next
  to no shade on a phone, and it ignores the theme.
- A `scrollEdge` token: every theme would give it the value its `chrome` layer already implies.
- A `Scroll` of ui's own that holds its edges: `List` and virtual lists need the same, and the app would lose their props.
