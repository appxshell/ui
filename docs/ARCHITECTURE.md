# ui.xshell Architecture

ui.xshell is App X Shell's own component library for [NSH](https://nsh.dev): a small set of atoms and overlays that
look like App X Shell under Shell UI and feel native on every platform under the platform's theme. It is a
rewrite to the [design spec](design/README.md), not a trimmed copy of shadcn-nsh; shadcn-nsh is the experience and the
yardstick. Terms are defined in [GLOSSARY.md](GLOSSARY.md).

The design spec in `docs/design/` is upstream of this file: what a component must have and how it looks is decided
there; this file says how the code is organised. Where the two disagree, this file changes.

## Stack

**Language**: TSX for NSH, as a TSX nshm
_Avoid_: React and DOM APIs, Rust (no `ext/` crates in this repository)

**Behavior**: nsh/base and NSH primitives
_Avoid_: a behavior package of our own; key, focus or press handling written in ui

**Runtime theme**: NSH cssVars applied with `setTheme`, plus the theme file's `ui` section for what cssVars cannot hold
_Avoid_: a theme runtime of our own; DTCG, shadcn or tweakcn formats at runtime (they are converted on import)

**Distribution**: the whole repository is one TSX nshm, installed with `nsh add github:appxshell/ui`
_Avoid_: npm packages, a registry, a CLI that copies source into apps

**Package name**: `xshell-ui` in `nsh.json` (`xshell-ui`, `xshell-ui/theme`, …); ui.xshell is the public name
_Avoid_: `ui.xshell` as a package or export name

## Modules

The repository is one nshm. Its modules are folders, each reached only through the export names in `nsh.json`.

| Module | Folder    | Export names                               | Holds                                                                                                   |
| ------ | --------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| theme  | `theme/`  | `xshell-ui/theme`, `xshell-ui/themes/<id>` | Theme file format, the `ui` section, import conversion, contrast and legibility checks, built-in themes |
| styles | `styles/` | `xshell-ui/styles`                         | Each style's switch table; the terminal style's own looks                                               |
| ui     | `ui/`     | `xshell-ui`                                | The 22 atoms, the 6 overlays, Field wiring, the core helpers                                            |
| kit    | `kit/`    | `xshell-ui/kit/<component>`                | Kit components: what apps need that ui does not admit                                                   |

Two folders are not exported: `gallery/` (an NSH app holding acceptance tests, recipes and the shadcn-nsh comparison
table) and `tools/` (the gate scripts).

```mermaid
flowchart LR
  theme --> styles
  styles --> ui
  ui --> kit
  kit --> app[App X Shell apps]
  ui --> app
  nsh[nsh and nsh/base] -. used by .-> theme
  nsh -. used by .-> ui
  nsh -. used by .-> kit
```

- A module imports only modules to its left; nothing imports `gallery/` or `tools/`.
- `kit/` and `gallery/` import ui only through its export names, exactly as an app does, never by internal path.
- Within a module, components use each other only through public props: ListRow may hold a Checkbox; Dialog's buttons
  are Buttons.
- The export table in `nsh.json` is the public surface. A file not reachable from an export is private.
- Apps write no components. When ui or kit lacks a behavior or an app needs a component extended, the change is made
  in this repository, under the growth rules below.

## Layout

```
nsh.json                    package name, version, NSH versions, export table
package.json                bun scripts: check, fix, test; engines.nsh pins the NSH CLI CI installs
theme/                      theme module: format, resolution, import checks, built-in themes (pure, no NSH import)
  themes/<id>.theme.json    built-in themes (ink as the base, then Shell UI and apple, then material and winui)
  themes/<id>.ts            the export entry of each built-in theme users may choose
  app-theme.json            generated: Ink resolved to plain cssVars, for an app's nsh.json "theme"
styles/                     style switch tables
  terminal/<component>.ts   the terminal style's look, one file per component that needs it
ui/
  core/                     core helpers (a fixed file list; see the gate)
  <component>/
    <component>.tsx         wiring: which nsh/base component, the parts, the props
    look.ts                 the shared look
    index.ts                public entry: the component and its props type
kit/<component>/            same shape as ui/<component>/
gallery/                    an NSH app that installs this repository by path, as an app does
  App.tsx                   every component under each built-in theme, accent and appearance
  COMPARISON.md             the shadcn-nsh comparison table
  <component>/
    spec.md                 the component's spec summary: parts, states, keys, acceptance items
    <component>.fixture.tsx what the acceptance tests open
    <component>.test.tsx    acceptance tests
tools/                      gate scripts run by `check`; theme-build.ts writes theme/app-theme.json
```

- `ui/<component>/` and `kit/<component>/` are named after the component in kebab case (`list-row`), matching the
  design spec's component names.
- Recipes (compositions that are not admitted) live in `gallery/`, are copied by apps, and are never exported.
- No catch-all folders. A helper used by two components goes in `ui/core/` only after review (see the gate below).

## Inside a component

- **The wiring file has no styling.** It names the nsh/base component it wraps, lists the parts, and declares the
  props. It does not destructure props, and writes no class: every class comes from the look, part by part.
- **The look file has no behavior.** It is a pure function from part, state and current style switches to classes. It
  reads only tokens, component overrides and switches, and imports no theme or style file.
- **The core helpers choose the look.** A component asks for its look; the core helpers return `look.ts` for every
  style except terminal, which gets `styles/terminal/<component>.ts`. That choice is written once, in the core helpers.
- **The core helpers stay thin**: reading tokens and the `ui` section, reading switches, merging classes, choosing the
  look, Field's description and error wiring, and a small set of shared state helpers. They also handle the NSH pitfalls
  that shadcn-nsh's `lookClasses` worked around (inline styles beating classes, template class names containing spaces
  being dropped, leftover press and hover states), so no look file works around them itself.
- **No platform, theme or style names in components.** Platform differences live only in NSH primitives and in the
  system variant chosen at startup; theme differences only in token values; style differences only in switches.
- **Kit components follow the same shape** and also read only tokens and switches.

## Seams

**Look** (`ui/core`): the one place a component's appearance is chosen
_Adapters_: the shared `look.ts`, the terminal style's look

**Theme source** (`theme`): turns a theme file of any accepted format into resolved cssVars and the `ui` section
_Adapters_: ui's own `.theme.json`, shadcn and tweakcn cssVars or CSS, W3C DTCG

**System variant** (`ui`): an atom's control drawn by the system or by ui, behind the same props
_Adapters_: ui's drawn control, a system control from a separate nshm that wraps a capability package (see M0
results), a test double

## Growth rules

These hold for ui and kit alike, so the library grows one component at a time and does not grow back into shadcn-nsh's
shape.

1. **Compose first.** A new component must show that the existing atoms and overlays cannot compose it. A composition
   that works becomes a recipe in `gallery/`.
2. **A real need.** Work starts only when a named screen of a named App X Shell app needs it; the request says which.
3. **Spec and failing tests first.** The design spec's page, `gallery/<component>/spec.md` and failing acceptance tests
   land before the component's code.
4. **Caps.** ui has at most 22 atoms and 6 overlays. Raising a cap starts with a change to the design spec that says
   why the admission criteria fall short. An app-level need goes to kit, not into ui.
5. **Compared with shadcn-nsh.** A component with a shadcn-nsh counterpart records both sides' line count, file count
   and shared modules used in the gallery's comparison table. The new one should be smaller with fewer dependencies; a
   larger one states why.
6. **Kit passes the same gate**, and uses only ui's export names. Where ui is awkward to use, that is recorded as a ui
   improvement, not worked around in kit.

The order is fixed: an app's need → can it be composed → ui or kit → design spec page → failing acceptance test →
code → comparison entry → review and merge.

## Gate

The rules above are enforced by scripts in `tools/`, run by `check` in CI on every pull request.

| Check                  | Fails on                                                                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Dependency direction   | A module importing one to its right; kit or gallery importing ui by internal path                                                  |
| Unaware of themes      | A theme, style or platform name in a component or look file; reading theme internals                                               |
| Values from tokens     | A literal color, size or duration in a look file                                                                                   |
| Behavior from nsh/base | Key, focus or press handling in a component outside the allow list                                                                 |
| NSH coding conventions | Destructured props, a class written in a wiring file, template class names, motion not behind `motion-safe:`                       |
| Export table           | `nsh.json` exports that do not match the modules' entry files; a version that does not match the tag                               |
| Admission material     | A new component without its spec summary, acceptance test or comparison entry                                                      |
| Caps                   | More than 22 atoms or 6 overlays, a switch outside the list, a new file in `ui/core/`, each needing a reviewer's explicit approval |
| Public interface       | An exported type removed or narrowed since the last tag without a major version bump                                               |

The public interface check is our own: NSH's `nsh compat record` and `nsh compat check` cover Rust nshm only. Each
release snapshots the exported type declarations and compares them with the previous tag, under NSH's rule that a
version line only adds. It starts with the first release tag, when there is something to compare with; every other
check in the table runs in `tools/gate.ts`, and `tools/gate.test.ts` breaks each rule once to show it fails.

Tests:

- **Acceptance tests** in `gallery/` cover behavior, the roles and states the screen reader reports, and keys, in
  each target platform's native tests.
- **Screenshot baselines** for each component under each built-in theme, light and dark, pointer and touch sizing.
- **Theme checks**: built-in themes go through the same import checks as user themes (contrast, legibility, override
  list).
- **App's-eye check**: gallery and kit import only export names and pass `nsh check` as an app would.

## Milestones

| Milestone             | Work                                                                                                                                                                           | Done when                                                                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M0 Foundation         | Repository layout, `nsh.json` export table, theme format and `ui` section, Ink as the base with Shell UI on it, the Apple theme, two switch tables, core helpers, gate scripts | CI runs every check on the empty library; a component that reads a theme name is blocked; the three experiments below have results written back here     |
| M1 Three atoms        | Button, TextField, ListRow, each with spec summary and failing tests first                                                                                                     | Acceptance tests pass on macOS, iOS, Web and Linux; baselines under Shell UI and Apple; `v0.1.0` tagged and installable with `nsh add` into an empty app |
| M2 Compare and review | Compare the three with their shadcn-nsh counterparts; review which rules hurt                                                                                                  | Comparison table filled in; this file revised once from the review                                                                                       |
| M3 First real app     | Move one screen of one App X Shell app to the new library                                                                                                                      | Every component that screen lacks entered ui or kit through the growth rules; the app wrote none                                                         |

After M3, components are added as apps need them. The Material and WinUI themes come after M3, and adding them must
not change component code. The theme editor (Studio) comes after those two themes.

The three atoms: Button settles how look files and switches are written; TextField exercises Field wiring, input
methods and the most switches; ListRow is the only atom that holds a selected state and the one kit composes most.

### M0 results

M0 ran on NSH 0.10.1, headless (`nsh test` playing macOS and iOS). Each result says what was run.

- **System controls: detection does not work, so system variants move to a separate nshm.** An `import()` of
  `nsh-system-controls`, with a literal or a computed specifier, fails the app's build with `UNRESOLVED_IMPORT` when
  the app has not installed it; NSH's "`import()` rejects where the nshm is not linked" holds only for an nshm the app
  lists for other targets. So ui cannot look for the package. When the first atom with a system variant (Switch,
  SegmentedControl, date-time picking) arrives, its system variant ships as a small nshm of its own that depends on
  nsh-system-controls and registers with ui through a public entry; an app that wants system controls installs that
  nshm. ui itself keeps no native dependency.
- **App token class names: ui's own classes need nothing from the app; the app's own classes need ui's tokens in its
  theme.** An app on NSH's default theme that installs ui by path and calls `applyTheme` draws ui's Button with Shell
  UI's fill, radius and height: classes inside the nshm are not checked against the app's theme and resolve once
  `setTheme` gives the tokens. The app's own classes naming ui tokens (`bg-chrome`, `h-(--control-md)`) also resolve
  at run time, but `nsh check` warns that they are unknown classes. ui's `token()` calls were typed against the app's
  theme and failed its type check; the core helpers now read tokens untyped. So an app that uses ui's tokens in its
  own views points `nsh.json` `"theme"` at a file holding them: `theme/app-theme.json`, generated from Ink. `"theme"`
  takes only a file path, not a package specifier (`xshell-ui/theme/app-theme.json` is "No such file"), so an app
  that installs ui from GitHub keeps a copy until NSH can name a theme inside an nshm, which is worth asking NSH for.
- **Shadow and motion channel: numbers go in cssVars; shadows and curves stay in the `ui` section.** `setTheme` keeps
  numbers (`duration-fast: 180`, `press-scale: 0.97`, spring stiffness and damping) and silently drops shadows,
  cubic-bezier curves and durations written with a unit (`"180ms"`); `shadow-(--name)` is an unknown class. So
  durations and scales stay in cssVars as plain numbers of milliseconds and factors, and the `ui` section's format is
  fixed: `ui.layers.<layer>.shadow`, `ui.layers.<layer>.material`, and `ui.motion` curves and springs. The core
  helpers hand shadows and curves to looks as styles (`motion()`); looks keep transitions behind `motion-safe:`.

Other findings:

- NSH's `text-<step>` classes take Tailwind's step names only, so the type scale is written
  `text-(length:--text-body) leading-(--text-body--line-height)`, not `text-body`.
- NSH 0.10.1 exposes no Increase Contrast or Reduce Transparency setting. `applyTheme` takes `contrastHigh` from the
  app until NSH reports it; worth asking NSH for both.
- NSH 0.10.1's headless accessibility tree reports no role for `Input`; the platforms report a text field. Worth
  reporting to NSH.
- A component that called `applyTheme` in its body re-ran whenever a signal read there changed and applied the old
  theme again; `applyTheme` now runs untracked.
- The runtime legibility step turned the labels on Apple's system blue and on Shell UI's product colors black at
  4.5:1. The label of a filled control now needs 3:1, as large text does
  ([decision 0007](decisions/0007-filled-control-labels.md)), so those labels stay white.

Where M0 stands: `bun run check` and `bun run test` run every check, and CI runs them once its workflow is in (it
needs a maintainer to add it, as CONTRIBUTING says); a component that reads a theme name is blocked
(`tools/gate.test.ts`); the three results are above. M1's three atoms are in, each with its spec summary and
failing tests first, and their acceptance tests pass headless as macOS and iOS. Runs on real macOS, iOS, Web and
Linux, screenshot baselines and the `v0.1.0` tag remain.

## What comes from shadcn-nsh

Experience and small tools come over, rewritten to this structure; no file is copied whole.

- **Comes over:** the `lookClasses` workarounds (into the core helpers); the platform measurements in its theme
  READMEs (as built-in theme starting values); the material degradation steps; a few field-state helpers that do not
  overlap nsh/base; the gallery's native behavior and screen reader tests (rewritten per component); its lint scripts
  (as gate checks); its TSX nshm publishing setup.
- **Stays behind:** the component code (each is rewritten under the growth rules); the ThemeSpec four-tier model and
  runtime; the nine surface roles and 19 control slot groups; terminal branches inside components; the registry and
  copy-into-app CLI.
