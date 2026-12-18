# Compared with shadcn-nsh

Growth rule 5 in [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md): each component with a shadcn-nsh counterpart records
both sides here. The new one should be smaller with fewer dependencies; a larger one says why. shadcn-nsh is measured
at [aningdev/shadcn-nsh@52347a9](https://github.com/aningdev/shadcn-nsh) (0.21.0): the component file plus the files of
`packages/ui/lib/` it imports, as lines of code without blank lines and comments.

| Component | ui.xshell lines | ui.xshell files | ui.xshell shared modules | shadcn-nsh lines | shadcn-nsh files | shadcn-nsh shared modules | Note |
| --------- | --------------- | --------------- | ------------------------ | ---------------- | ---------------- | ------------------------- | ---- |
