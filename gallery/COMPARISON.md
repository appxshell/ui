# Compared with shadcn-nsh

Growth rule 5 in [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md): each component with a shadcn-nsh counterpart records
both sides here. The new one should be smaller with fewer dependencies; a larger one says why. shadcn-nsh is measured
at [aningdev/shadcn-nsh@52347a9](https://github.com/aningdev/shadcn-nsh) (0.21.0): the component file plus the files of
`packages/ui/lib/` it imports, as lines of code without blank lines and comments. ui.xshell counts the component's own folder; the shared modules are
the `ui/core` files it reaches, counted once for the whole library.

| Component  | ui.xshell lines | ui.xshell files | ui.xshell shared modules                  | shadcn-nsh lines | shadcn-nsh files | shadcn-nsh shared modules                                                                   | Note                                                                                                                                                                                        |
| ---------- | --------------- | --------------- | ----------------------------------------- | ---------------- | ---------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| button     | 87              | 3               | 5 (classes, look, metrics, motion, theme) | 2571             | 9                | 8 (feedback, icons, look, measure, motion, outline-look, press-stretch, utils)              | shadcn-nsh's file also holds icon-only and link sizes, group joins, press stretch and a pending spinner, so the gap is partly scope; none of that is in the spec for v0                     |
| text-field | 129             | 3               | 3 (classes, look, theme)                  | 1855             | 10               | 9 (feedback, field-edge, field-look, field-state, look, motion, outline-look, state, utils) | shadcn-nsh's Input also has soft and ghost variants, a reject shake and grow-to-fit; its field look is shared with other fields, so part of the 1855 lines serves Select and DatePicker too |
