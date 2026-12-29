# ui.xshell Architecture

ui.xshell is App X Shell's shared component library for [NSH](https://nsh.dev): 25 atoms and 6 overlays that present
Shell UI on Linux/Web and native platform feel under Apple, WinUI and Material themes. Domain terms are defined in
[GLOSSARY.md](GLOSSARY.md); cross-platform interface rules live upstream in `docs/design/`.

## Stack

**Language**: TypeScript / TSX for NSH, distributed as one TSX nshm
_Avoid_: React, DOM APIs, Rust crates (`ext/`) in this repository

**Runtime & toolchain**: Bun 1.5+ (`bunfig.toml` for `bun fmt`, `bun lint` with `typeAware`/`typeCheck`, `bun test`,
`bun tools/*`; `.githooks/pre-commit` for staged lint & formatting) and the NSH CLI (`nsh check`, `nsh test` for NSH TSX)
_Avoid_: `vite-plus`, Node.js, npm, yarn, pnpm, eslint, prettier, biome, standalone `tsc` (Bun 1.5 natively covers
formatting, type-aware linting, type checking, and tests in one config file without overlapping wrappers)

**Behavior**: `nsh/base` and NSH primitives
_Avoid_: custom press, focus, key handling, or behavior packages

**Runtime theme**: NSH `cssVars` applied via `setTheme`, paired with typed `ui` sections (`layers`, `motion`,
`controls`, `window`) in `.theme.json`
_Avoid_: custom CSS-in-JS runtimes, non-OKLCH color literals (`#hex`, `rgb()`, `rgba()`, `hsl()`)

**Distribution**: one TSX nshm installed via `nsh add github:appxshell/ui` (`xshell-ui` in `nsh.json`)
_Avoid_: npm packages, copy-into-app CLIs, `ui.xshell` as a package specifier

## Layers

```mermaid
flowchart LR
  theme --> components
  components --> kit
  kit --> app[App X Shell apps]
  components --> app
  nsh[nsh and nsh/base] -. used by .-> components
  nsh -. used by .-> kit
```

- A module imports only modules to its left; nothing imports `gallery/`, `showcase/`, `tools/`, or `skills/`.
- `theme/` is pure TypeScript with zero NSH imports.
- `kit/`, `gallery/` and `showcase/` import ui only through the export names declared in `nsh.json`, never by relative
  internal path. The exceptions import `components/core` for the internal renderer (decision 0011): the gallery's material
  lab and the `MaterialView` fixture, which show and test it, and the showcase's `lib/drawn-by.ts`, which
  names the backend that draws a material.
- Within `components/`, atoms and overlays compose one another only through public props.
- `components/` and `theme/` never import native capability packages (such as `nsh-system-controls`); host apps register
  them through `registerNativeControls()`.

## Layout

```
nsh.json                    package name (`xshell-ui`), version, NSH range, public export table
package.json                Bun entry points (`prepare`, `check`, `fix`, `test`) and pinned `engines.nsh`
bunfig.toml                 organization Bun settings (`[run]`, `[fmt]`, `[lint]` with `typeAware` & `typeCheck`)
theme/                      pure theme module: format, resolution, validation, glass path, presets
  presets/<id>.theme.json   built-in theme definitions (`ink` base; `shellui`, `apple`, `winui`, `material`)
  presets/<id>.ts           typed public entry for each choosable theme (`xshell-ui/themes/<id>`)
  app-theme.json            generated plain cssVars for an app's `nsh.json` `"theme"`
components/                 main entry (`xshell-ui`): 25 atoms, 6 overlays, core helpers
  core/                     fixed helper list enforced by the gate (`CORE_FILES`): looks, faces, motion, text, theme state, and the material files under [Seams](#seams)
  <component>/
    <component>.tsx         wiring: wrapped nsh/base primitive, parts, public props (no class literals)
    look.ts                 pure function `(part, options, controls: ResolvedControls) => string`
    index.ts                public export of the component and its prop types
kit/<component>/            app-level compositions, same shape as `components/<component>/`; added with the first one
gallery/                    NSH workbench app consuming `xshell-ui` by public export names
  App.tsx                   workbench shell and 4-axis live switcher
  sections/                 modular showcase sections
  COMPARISON.md             how each component differs from its shadcn-nsh counterpart
  components/<component>/   `spec.md`, `<component>.fixture.tsx`, `<component>.test.tsx`
showcase/                   NSH app of whole pages that check the design language, by public export names
  App.tsx                   the window: which page fills it, and the system material behind it
  pages/                    the sample product's home (working intensity) and its website (display intensity)
  parts/, lib/              what both pages share: window frame, look settings, timer, tasks and day cards, sample data, trial theme, name of the backend in use, two languages
skills/                     agent skills shipped with this repository (`npx skills add appxshell/ui`)
  appxshell-ui/             hand-written `SKILL.md` + generated `references/` synced from `docs/reference/`
tools/                      gate (`gate.ts`), theme generator (`theme-build.ts`), reference/skill generator (`docs-build.ts`)
docs/                       architecture, glossary, decisions, design specs, and API reference (`docs/reference/`)
```

- `components/<component>/`, `kit/<component>/`, and `gallery/components/<component>/` mirror one another in kebab case.
- No catch-all folders (`utils/`, `helpers/`, `common/`). Every top-level folder is checked against `## Layout` by the gate.
- `theme/app-theme.json` and `skills/appxshell-ui/references/` are generated by `bun run fix` and verified read-only by `bun run check`.

## Seams

**Look** (`components/core/look.ts`): maps `(part, options, controls)` to token-based class strings without platform or
theme names in component code
_Adapters_: each component's pure `look.ts`, pure `classes.ts` helpers

**Layer & control material** (`theme/material*.ts` + `components/core/material*.ts`):
maps the two base materials (`glass`, `glass-clear`) and the ones derived from `glass` (one entry each in
`DERIVED_MATERIAL_RECIPES`), all moved by intensity, the theme's material per layer (`Panel`, overlays) or the one a free `Panel` names, the `cover` of the
controls that are glass where the theme says so (`controls.material`; `Button` to `Badge`, resolved by `createControlMaterial()` and drawn by `MaterialFace`), the nearest `MaterialScope`, global `Preferences.material`, and host (`view` vs `popup`) to the best available
backend. `resolveSurface()` decides; the internal `MaterialView` draws it.

| File                                                   | Holds                                                                      |
| ------------------------------------------------------ | -------------------------------------------------------------------------- |
| `theme/material.ts`                                    | names, types and the recipe of every material: the numbers to tune         |
| `theme/material-optics.ts`                             | how the intensity moves blur, veil and face                                |
| `theme/material-backend.ts`                            | which backend and system material a host can draw                          |
| `theme/material-css.ts`, `theme/edge-mask.ts`          | CSS values of a material; masks of progressive blur and edge fades         |
| `components/core/material.ts`                          | `resolveSurface()`: plans a surface, then hands it to one backend          |
| `components/core/material-plan.ts`                     | everything decided before a backend draws: material, color, corner, shadow |
| `components/core/material-{native,css,shader}.ts`      | one backend each                                                           |
| `components/core/material-scope.ts`                    | the nearest `MaterialScope`                                                |
| `components/core/material-view.tsx`                    | the view that draws a resolved surface                                     |
| `components/core/{control-material,overlay-chrome}.ts` | the material of controls; the chrome of popups, modals, sheets and toasts  |
| `components/core/edge-effects.ts`                      | progressive blur and edge fades next to a scroll view                      |

_Adapters_, in the order they are tried: native `glassEffect` / window `backdrop`, CSS `backdropFilter`, unified WGSL
Uber-Shader (`SURFACE_MATERIAL_WGSL`), opaque solid fallback

**Native controls** (`components/core/faces.ts`): allows an atom to delegate to an OS-native mobile control behind the
same props while keeping `xshell-ui` free of native dependencies
_Adapters_: ui's drawn control, host-registered `NativeControlsAdapter` (e.g. `nsh-system-controls`), headless test double

## Growth rules

1. **Compose first.** Show that existing atoms and overlays cannot compose the need; composable patterns become gallery
   recipes rather than exports.
2. **A real need.** Add a component only when a named screen of an App X Shell app requires it.
3. **Reference, spec and tests first.** Update `docs/reference/`, `gallery/components/<component>/spec.md`, and acceptance
   tests with the implementation.
4. **Caps.** `components/` holds at most 25 atoms and 6 overlays. App-level compositions belong in `kit/`.
5. **Compared with shadcn-nsh.** Say in `gallery/COMPARISON.md` how it differs from its counterpart, and why if it is larger.

## Gate

`tools/gate.ts` enforces these conventions on every `bun run check` and PR:

- **Layout**: rejects unlisted top-level folders or unknown root files.
- **Dependencies**: enforces left-to-right module arrows, export-only imports from `kit/`, `gallery/` and `showcase/` (the materials section of the gallery, the
  `MaterialView` fixture and the showcase's `lib/drawn-by.ts` may import `components/core`), and forbids
  importing `nsh-system-controls` inside `theme/` or `components/`.
- **Unaware**: forbids theme, style, or platform names in `components/<name>/` and `kit/<name>/`.
- **Tokens**: forbids literal colors, sizes, durations, radii, and hardcoded `corner-squircle` in `look.ts`.
- **Behavior**: forbids custom key, focus, or raw press handlers outside `nsh/base`. The one exception is `field`: `nsh/base`
  has no field label, so `Field` handles the press on its label and moves focus to its control.
- **Conventions**: forbids destructured props (including multiline/arrow components), inline `class="..."` in wiring
  files, template literal class names, unguarded motion classes without `motion-safe:`, and hardcoded `tone="inverse"` on
  button icons.
- **API discipline**: forbids `selected` on `Button`/`IconButton`, `invalid` on `Switch`/`Checkbox`, and `size` enum
  unions (`"sm" | "md" | "lg"`) on controls.
- **Exports & Admission**: verifies `nsh.json` exports, `components/index.ts` coverage, `docs/reference/` public API
  coverage, and per-component spec/test/comparison files.
- **Caps & Themes**: enforces 25-atom / 6-overlay caps, fixed `components/core/` file list, OKLCH-only theme presets,
  and full `validateTheme()` contrast/format checks.
