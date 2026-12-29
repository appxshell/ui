# Compared with shadcn-nsh

Growth rule 5 in [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md): each component says here how it differs from its
counterpart in [aningdev/shadcn-nsh@52347a9](https://github.com/aningdev/shadcn-nsh) (0.21.0). The new one should be
smaller with fewer dependencies; a larger one says why.

| Component         | Counterpart | Difference                                                                                                                                            |
| ----------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| button            | yes         | shadcn-nsh's file also holds icon-only and link sizes, group joins, press stretch and a pending spinner; none of that is in the spec for v0           |
| text-field        | yes         | shadcn-nsh's Input also has soft and ghost variants, a reject shake and grow-to-fit; its field look also serves Select and DatePicker                 |
| list-row          | yes         | Compared with shadcn-nsh's Item, which also covers reordering, media and several layouts                                                              |
| card              | yes         | Replaces shadcn-nsh's Card and its content surface roles; its material is the theme's                                                                 |
| panel             | —           | New atom for a pane of material: window chrome with an `edge`, floating tools, or text on a picture                                                   |
| text              | —           | New atom owning the 7-step shared type scale, semantic tones, monospace and tabular numerals                                                          |
| separator         | yes         | Pure hairline divider reading `stroke-hairline` and `line`                                                                                            |
| badge             | yes         | Neutral and semantic status pills with tabular numerals; larger because the `soft` ones can be glass                                                  |
| spinner           | yes         | Status region sized by `icon-*` tokens; larger because it draws three forms: ring, spokes and arc                                                     |
| switch            | yes         | Track and thumb drawn from the theme's `controls.switch`, or the system's own switch                                                                  |
| checkbox          | yes         | Wraps `nsh/base` Checkbox with checked, indeterminate and invalid states; larger because it draws its mark stroke by stroke and holds its label       |
| toggle            | yes         | Two-state pressed control for toolbars; larger because it also holds `ToggleGroup`                                                                    |
| segmented-control | yes         | Wraps `ToggleGroup` + `Toggle` as a plate sliding in a track, in every theme                                                                          |
| tabs              | yes         | Wraps `Tabs` + `Tab` and adds `TabsList` and `TabsPanel`; the indicator follows `tabIndicator`                                                        |
| progress          | yes         | Linear determinate and indeterminate bar; larger because it draws both sweeps, `pingpong` and `dual`                                                  |
| progressive-blur  | —           | New atom for the edge that content scrolls out under                                                                                                  |
| field             | yes         | Associates label, description and error via `accessibilityDescribedBy`                                                                                |
| icon              | yes         | Built-in 24x24 Canvas vector glyphs + custom paths with semantic tones and Pointer/Touch icon steps                                                   |
| link              | yes         | Wraps `nsh/base` Link with default, quiet, current and visited looks plus growing underline and external nudge                                        |
| skeleton          | yes         | Line, rect, circle and multi-line pulsing placeholders honoring Reduce Motion; larger because of the multi-line form                                  |
| radio             | yes         | Wraps `RadioGroup` + `Radio` with standard ring and choice-tile card looks and bouncy dot pop-in                                                      |
| slider            | yes         | Wraps `nsh/base` Slider with a thumb per theme (`controls.slider`), spring feedback and an optional readout                                           |
| select            | yes         | Wraps `nsh/base` Select; the trigger is a field following `fieldEdge`, and the popup looks like the region it opens from                              |
| date-time-field   | yes         | Wraps `nsh/base` TimeField for time and DatePicker for dates; larger because it holds the popup calendar, which shadcn-nsh keeps in its own component |
| shortcut-input    | —           | New atom wrapping `nsh/base` ShortcutInput with `fieldEdge`, `FieldContext` inheritance and haptic capture                                            |
| tooltip           | yes         | Wraps `nsh/base` Tooltip with desktop hover and focus hints and an optional shortcut badge                                                            |
| popover           | yes         | Wraps `nsh/base` Popover with the theme's `float` material, an entrance and an optional header                                                        |
| menu              | yes         | `Menu`, `ContextMenu`, `Submenu`, `MenuItem`, `MenuLabel` and `MenuSeparator`, following `menuSelectedMark` and `menuHighlight`                       |
| dialog            | yes         | Wraps `nsh/base` Dialog with dialog and alertdialog semantics and the theme's own entrance                                                            |
| sheet             | yes         | Wraps `nsh/base` Sheet for edge-docked drawers and swipeable bottom sheets with grabber and safe-area insets                                          |
| toast             | yes         | Wraps `nsh/base` Toast + ToastStack + ToastManager inside Overlay with semantic tones, actions and swipe dismissal                                    |
