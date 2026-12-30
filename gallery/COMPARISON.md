# Compared with shadcn-nsh

Growth rule 5 in [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md): each component says here how it differs from its
counterpart in [aningdev/shadcn-nsh@52347a9](https://github.com/aningdev/shadcn-nsh) (0.21.0). The new one should be
smaller with fewer dependencies; a larger one says why.

| Component         | Counterpart | Difference                                                                                                                                                                   |
| ----------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| button            | yes         | shadcn-nsh's file also holds icon-only and link sizes, group joins, press stretch and a pending spinner; none of that is in the spec for v0                                  |
| input             | yes         | shadcn-nsh's Input also has soft and ghost variants, a reject shake and grow-to-fit; its field look also serves Select and DatePicker                                        |
| list-row          | yes         | Compared with shadcn-nsh's Item, which also covers reordering, media and several layouts; also holds `ListGroup`                                                             |
| card              | yes         | Replaces shadcn-nsh's Card and its content surface roles; its look is the theme's                                                                                            |
| panel             | —           | New atom for a pane of window chrome: docked with an `edge`, or free for floating tools                                                                                      |
| text              | —           | New atom owning the 7-step shared type scale, semantic tones, monospace and tabular numerals                                                                                 |
| separator         | yes         | Pure hairline divider reading `stroke-hairline` and `line`                                                                                                                   |
| badge             | yes         | Neutral and semantic status pills with tabular numerals                                                                                                                      |
| spinner           | yes         | Status region sized by `icon-*` tokens; larger because it draws three forms: ring, spokes and arc                                                                            |
| switch            | yes         | Track and thumb drawn from the theme's `controls.switch`, or the system's own switch                                                                                         |
| checkbox          | yes         | Wraps `nsh/base` Checkbox with checked, indeterminate and invalid states; larger because it draws its mark stroke by stroke and holds the text of a card                     |
| toggle            | yes         | Two-state pressed control for toolbars; larger because it also holds `ToggleGroup`                                                                                           |
| segmented-control | yes         | Wraps `ToggleGroup` + `Toggle` as a plate sliding in a track, in every theme                                                                                                 |
| progress          | yes         | Linear determinate and indeterminate bar; larger because it draws both sweeps, `pingpong` and `dual`                                                                         |
| scroll-edge       | —           | New atom for the edge that content scrolls out under                                                                                                                         |
| field             | yes         | Built from parts; adds the row layout and joins name, description and error to the control                                                                                   |
| icon              | yes         | Built-in 24x24 Canvas vector glyphs + custom paths with semantic tones and Pointer/Touch icon steps                                                                          |
| link              | yes         | Wraps `nsh/base` Link with default, quiet, current and visited looks plus growing underline and external nudge                                                               |
| skeleton          | yes         | Line, rect, circle and multi-line pulsing placeholders honoring Reduce Motion; larger because of the multi-line form                                                         |
| radio             | yes         | Wraps `RadioGroup` + `Radio` with standard ring and choice-tile card looks and bouncy dot pop-in                                                                             |
| slider            | yes         | Wraps `nsh/base` Slider with a thumb per theme (`controls.slider`), spring feedback and an optional readout                                                                  |
| select            | yes         | Wraps `nsh/base` Select; the trigger is a field following `fieldEdge`, and the popup looks like the region it opens from; `items` and `header` are props, not parts          |
| date-time-input   | yes         | Wraps `nsh/base` TimeField for time and DatePicker for dates; larger because it holds the popup calendar, which shadcn-nsh keeps in its own component                        |
| shortcut-input    | —           | New atom wrapping `nsh/base` ShortcutInput with `fieldEdge`, `FieldContext` inheritance, haptic capture and the keys as a Kbd                                                |
| kbd               | yes         | Takes the keys in `nsh/keymap` notation, not caps the app writes; one component instead of a cap and a group                                                                 |
| tooltip           | yes         | Wraps `nsh/base` Tooltip with desktop hover and focus hints and an optional shortcut as a Kbd                                                                                |
| popover           | yes         | Wraps `nsh/base` Popover with the theme's `float` layer, an entrance and an optional header                                                                                  |
| menu              | yes         | `Menu`, `ContextMenu`, `Submenu`, `MenuItem`, `MenuLabel` and `MenuSeparator`, following `menuSelectedMark` and `menuHighlight`; `trigger` and `header` are props, not parts |
| dialog            | yes         | `Dialog` for a task and `AlertDialog` for a question, on one panel; the question brings its two buttons, the wait for the action and its error                               |
| sheet             | yes         | Wraps `nsh/base` Sheet for edge-docked drawers and swipeable bottom sheets with grabber and safe-area insets                                                                 |
| toast             | yes         | Wraps `nsh/base` Toast + ToastStack + ToastManager inside Overlay with semantic tones, actions and swipe dismissal                                                           |
| avatar            | yes         | Wraps `nsh/base` Avatar and AvatarGroup; the initials follow the type scale, and a dot or badge is the app's                                                                 |
| toolbar           | yes         | Wraps `nsh/base` Toolbar; no surface of its own, which is the job of `Panel`                                                                                                 |
| collapsible       | yes         | Wraps `nsh/base` Collapsible; its trigger is a list row, so there is no separate accordion                                                                                   |
| carousel          | yes         | Wraps `nsh/base` Carousel; takes data and draws its buttons and dots, and never moves on its own                                                                             |
| resizable         | yes         | Wraps `nsh/base` ResizablePanelGroup; the line can be left out where the colors of the panes tell them apart                                                                 |
| combobox          | yes         | Wraps `nsh/base` Combobox for one value or several as chips; shares its options and popup with select                                                                        |
| command           | yes         | Wraps `nsh/base` Command; takes data, and is put in a `Dialog` for a palette instead of bringing its own                                                                     |
| tree              | yes         | Wraps `nsh/base` Tree with the row look of `ListRow`                                                                                                                         |
| color-picker      | yes         | Wraps `nsh/base` ColorPicker with its parts laid out; larger because it styles five parts: area, slider, field, swatch, eye dropper                                          |
