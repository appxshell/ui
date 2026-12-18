# ui.xshell

ui.xshell: the interface components, themes and styles every App X Shell app builds from, written from scratch for NSH
with shadcn-nsh as experience. The design spec and architecture are written; there is no code yet.

Before changing anything, load the organization's skills: `npx skills add appxshell/skills` (and
`npx skills add longbridge/nsh` for NSH work). They teach how to work at each stage. The rules (branches, commits, pull
requests, languages, releases, names) are written only in
[CONTRIBUTING](https://github.com/appxshell/.github/blob/main/CONTRIBUTING.md); this file adds only what is particular
to this repository.

## Commands

None yet. When code arrives, `make check` and `make test` follow `codebase-setup`, and this section lists them.

## Working here

- The design spec in `docs/design/` is this repository's own kind of document, beside the ones CONTRIBUTING lists: the
  cross-platform interface rules other repositories follow. Like the architecture, it is English only.
- The design spec is upstream of `docs/ARCHITECTURE.md` and of the code: a component's parts, states, keys and looks
  change in the spec first.
- New components follow the growth rules in `docs/ARCHITECTURE.md`: compose first, a real app need, spec and failing
  tests before code.

## Constraints

- Behavior comes only from nsh/base and NSH primitives; ui writes none.
- No platform, theme or style names in component or look code.
- Apps write no components: what they need goes into ui or kit here.
- "App X Shell" and its logo are not licensed under Apache-2.0 (see `NOTICE`).

## Where to read

| Change                                               | Read first                                                                                                                    |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Any interface rule, platform behavior, principle     | [docs/design/README.md](docs/design/README.md)                                                                                |
| Tokens, themes, styles, theme file, import           | [docs/design/tokens-and-themes.md](docs/design/tokens-and-themes.md)                                                          |
| Adding or changing an atom, overlay or kit component | [docs/design/components.md](docs/design/components.md), then the growth rules in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Folders, modules, exports, the gate, milestones      | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)                                                                                  |
| What a term means                                    | [docs/GLOSSARY.md](docs/GLOSSARY.md)                                                                                          |
| Why a hard-to-undo choice was made                   | [docs/decisions/](docs/decisions/)                                                                                            |
