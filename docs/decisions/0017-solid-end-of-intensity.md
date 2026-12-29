# 0017 The upper half of the intensity ends nearly solid

2026-12-28. Superseded by [0020](0020-layers-and-glass.md).
Amends [0010](0010-unified-material-registry.md) and [0013](0013-derived-material-scale.md).

## Context

From 50% to 100% the intensity did next to nothing in WGSL and CSS. A derived material is already fully blurred at 50% and
got only 10% denser, and light `glass` followed native, which mostly blurs more. Over a page of vivid shapes the picture
changed by 1 to 5 levels of 255 on `mist` and `frost`, and by 5 on light CSS `glass`, against 12 to 31 from 0% to 50%.

## Decision

1. **From 50% to 100%, what shows through falls evenly to a fifth.** This holds for `glass` and for every derived material
   on it, in both appearances, in WGSL and in CSS. At 100% light `glass` lets 4% of the light behind it through, `mist` 6%
   and `frost` 3%. The rule scales what is left to see, so each material keeps its place and none turns fully opaque.
2. **Controls follow it too.** WGSL paints a control's fill over a glass face, which turns solid by itself. CSS has no such
   face, so there the fill takes the face in: its color moves toward the glass and its alpha rises by the same rule. A
   `cover` set by the app thickens in the same way, and so does the track of a segmented control.
3. **Everything up to 50% stays as it was,** and so does the blur along the whole range.
4. **`glass-clear` does not change.** Its upper half already moves a lot.
5. **Native does not change.** The system's own setting decides how thick its glass is.

## Consequences

- `glass` at 100% is denser than native glass and no longer matches its captures. The match holds from 0% to 50%.
- Materials that are nearly solid at 50%, such as `frost` and `mica`, still change little, because little is left to cover.

## Turned down

- Moving the recipes to 100% and thinning them at 50%: it changes the six materials at the setting every app starts with.
