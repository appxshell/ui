# 0009 Consolidate structural choices into `ui.controls` (supersedes 0003)

2026-12-22. Accepted. Supersedes [0003](0003-theme-values-style-structure.md).

## Context

Decision 0003 split appearance into `theme/` (token values) and `styles/` (7 structural switch tables). As native
fidelity for Apple, WinUI 3, Material 3 and Shell UI deepened, almost every structural choice (corner curve, spinner
kind, progress sweep, focus style, switch/slider geometry, menu highlight, control face paint) moved into typed
`ui.controls` data inside `.theme.json`. Keeping a parallel `styles/` module left dead switches (`field-trigger`,
`thumb-stroke`, redundant `focus`) and encouraged inferring platforms from switch combinations (`selected-mark` +
`control-inset`).

## Decision

Remove the `styles/` top-level module and `xshell-ui/styles` export. Consolidate the remaining structural choices
(`fieldEdge`, `listSelectedMark`, `tabIndicator`) into typed, validated fields inside `ui.controls` in `.theme.json`.
Every component `look.ts` stays a single pure function taking `(part, options, controls: ResolvedControls)`.

## Why

- **Single source of truth:** one `.theme.json` defines tokens, layers, motion and validated control structure.
- **Explicit orthogonal data:** eliminates platform inference from switch combinations.
- **Pure looks:** every `look.ts` reads only its `controls` parameter with no hidden global reads.
- **Validation preserved:** `validateTheme()` checks every enum, numeric bound, OKLCH color and token reference in
  `ui.controls`.

## Turned down

- Keeping `styles/` alongside `ui.controls`: redundant two-track configuration and unused parameter boilerplate across
  all 28 look files.
- Separate look files per theme: breaks single-look maintainability and duplicates component classes.
