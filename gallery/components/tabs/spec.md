# Tabs

`Tabs` holds the selected value, `TabsList` and `TabsTab` wrap `nsh/base` `Tabs` and `Tab`, and `TabsPanel` is the content of
one tab. The theme's `controls.tabIndicator` (`line`, `pill`, `fill`) decides the look; there is no variant.

## Parts

`root`, `list`, `tab`, `indicator`, `label`, `panel`.

## Acceptance

1. The list is a tablist; pressing another tab selects it, and only the selected tab's panel is mounted.
2. The panel is a tabpanel named by its tab.
3. A disabled tab says so and does not select.
4. Renders across Shell UI (`line`), Apple (`pill`) and Material (`fill`). With `glass` the list is a track, and `line` becomes `pill`.
