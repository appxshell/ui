# ui.xshell

ui.xshell is App X Shell's shared NSH component and theme library (32 atoms, 6 overlays, 4 built-in themes).

Before changing anything, load the organization's skills (`bunx skills add appxshell/skills` and
`bunx skills add longbridge/nsh`). Organization-wide rules (branches, commits, PRs, languages, releases, names) live
only in [CONTRIBUTING](https://github.com/appxshell/.github/blob/main/CONTRIBUTING.md).

## Commands

Bun 1.5 or later runs everything (`bunfig.toml`); Node.js is not needed. NSH commands require the NSH CLI pinned by
`engines.nsh`.

- `bun install --frozen-lockfile`: installs dependencies from `bun.lock` and enables `.githooks/pre-commit`
  (fixes lint and formats staged files on every commit). In a new clone run `bun run check` once first: it generates the
  NSH types that lint needs.
- `bun run check`: runs `nsh check`, `bun fmt --check`, `bun lint --max-warnings 0` (type-aware + type check), the
  gate, and generated-file drift checks (`app-theme.json`, skill references). Read-only.
- `bun run fix`: regenerates `theme/app-theme.json` and `skills/appxshell-ui/references/`, then runs `bun lint --fix`
  and `bun fmt`.
- `bun run test`: runs Bun unit tests (`theme/`, `tools/`) and NSH headless acceptance tests (`gallery/`, `showcase/`).
- `nsh run gallery`: opens the interactive workbench across themes, appearances, product accents and densities.
- `nsh run showcase`: opens the whole pages that check the design language (a sample product's home and its website).

## Working here

- `docs/design/` is upstream of `docs/ARCHITECTURE.md` and code: update interface rules there first.
- `docs/reference/` is the single source for public API docs; update it with any public API change and run
  `bun run fix` to regenerate `skills/appxshell-ui/references/`.
- New components follow the growth rules in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
- Apps write no reusable UI components: shared atoms/overlays go in `components/`, app-level compositions in `kit/`.

## Constraints

(Layout, dependency direction, theme-unaware looks, OKLCH presets, no `nsh-system-controls` import, no `Button.selected`,
no `Switch`/`Checkbox.invalid`, no control `size` enum variants, and reference sync are enforced automatically by
`bun run check`.)

- Variant and tone vocabulary is unified across the library: transparent/borderless is `ghost`, muted filled is `soft`,
  see-through with a line is `outline`, choice cards are `card`, semantic tones share
  `neutral | muted | accent | info | success | warning | destructive`, and direction is always `orientation`.
- Micro-animations follow one contract: color/surface feedback uses `surfaceMotion()` (popup menu/select rows highlight
  instantaneously), tactile controls with `--press-scale` use `pressMotion()` (fields, select triggers, list rows,
  menu items, segments and links never scale on press; the system's own glass swells where a solid control sinks), and geometric/overlay motion uses `springMotion()` /
  `animateSpring()`, always honoring `reduceMotion()`.
- All colors across themes, tokens, shadows and core styles use OKLCH (`oklch(...)`, `color-mix(in oklch, ...)`, or
  relative `oklch(from {token} ...)`).
- "App X Shell" and its logo are not licensed under Apache-2.0 (see `NOTICE`).

## Where to read

| Change                                               | Read first                                                                     |
| ---------------------------------------------------- | ------------------------------------------------------------------------------ |
| Public API, props, defaults, usage examples          | [docs/reference/README.md](docs/reference/README.md)                           |
| Agent usage skill for consuming `xshell-ui`          | [skills/appxshell-ui/SKILL.md](skills/appxshell-ui/SKILL.md)                   |
| Modules, layout, layering, seams, growth rules, gate | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)                                   |
| Canonical terms and relationships                    | [docs/GLOSSARY.md](docs/GLOSSARY.md)                                           |
| Design overview, principles, native feel             | [docs/design/README.md](docs/design/README.md)                                 |
| Shell UI brand visual language                       | [docs/design/shell-ui.md](docs/design/shell-ui.md)                             |
| Visual foundations (color, type, grid, layers, copy) | [docs/design/foundations.md](docs/design/foundations.md)                       |
| Interaction states, motion, overlays, accessibility  | [docs/design/interaction-and-motion.md](docs/design/interaction-and-motion.md) |
| Tokens, themes, import and checks                    | [docs/design/tokens-and-themes.md](docs/design/tokens-and-themes.md)           |
| Component tiers, admission criteria, roles and keys  | [docs/design/components.md](docs/design/components.md)                         |
| Hard-to-undo architectural decisions                 | [docs/decisions/](docs/decisions/)                                             |
