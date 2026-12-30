# 0028 What floats has one look, and it is almost opaque

2026-12-30. Accepted. Changes point 2 of [0020](0020-layers-and-glass.md).

## Context

A floating Panel was drawn as window chrome, so half of the page showed through it. That is right for a bar with a few labels, and
wrong for a list in a Panel. Beside it a popup was opaque with a gray line around it, and a card opaque with a bright top edge:
three surfaces above the page, three materials.

## Decision

1. **A Panel without an `edge` is on the layer `float`,** with the fill, blur, edge and shadow of a popup. With one it stays window chrome.
2. **`float` is 86% opaque over the blur of window chrome,** under Shell UI and Apple. It takes on the color of the page and shows none
   of its shapes. On Windows it is at least 96% opaque, as NSH advises for popups there. WinUI and Material keep their solid ones. A theme writes one blur, on `chrome`.
3. **Cards, dialogs and sheets are opaque,** and so is a list that opens as a sheet on a phone. They hold the most text, and there is nothing to
   see behind a scrim.
4. **Under Shell UI every raised surface has the same edge:** light on its top and a shadow that grows with the layer, no line. Under high contrast all
   are solid, with a line and without the light.

5. **Only a card on the page is raised.** In an overlay, a floating Panel or another card it is flat: a 5% tint of the text color, no shadow, no
   line. The component finds out where it stands. `variant="soft"` asks for the same on the page.
6. **Cards follow their platform.** Material's has the shadow of level 1, as its elevated card, and Apple's has no line: it is the secondary
   background on the primary one, in light as in dark.

## Consequences

- `muted` and `secondary` are translucent under Apple and Material too, as they were under Shell UI: an opaque gray vanished on gray cards.

- An open popup counts as a blur toward the dozen of one screen.
- An app that wants a clear pane over a photo asks for it: `glass` or `glass="clear"`.

## Turned down

- Opaque popups: beside translucent bars they looked like parts of another app.
- Variants for a raised, an outlined and a flat card: every app would have to pick by the place, and a line under Material or a shadow under
  Apple is not of that theme.
- One opacity for all: a bar at 86% is no longer glass, and a menu at 44% cannot be read.
- Translucent cards: they lie on the page itself, so there is nothing but its plain color to show.
