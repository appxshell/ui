# ui.xshell

English | [简体中文](README.zh.md)

![ui.xshell](docs/social-preview.png)

The interface components and themes every App X Shell app builds from. The same app code feels like the
platform's own app on macOS, iOS, Windows, Android, Linux and the Web, and users can switch themes or import their own.

ui.xshell is written from scratch for [NSH](https://nsh.dev), with shadcn-nsh as experience rather than a starting
point. The complete design system specs, all four built-in themes (Shell UI, Apple, WinUI and Material) with explicit
data-driven `ui.controls`, the cross-platform Optical Glass pipeline, and all 25 atoms + 6 overlays are in, with nothing
released yet. Until ui.xshell is ready, App X Shell apps keep using shadcn-nsh.

## What it holds

- **25 atoms and 6 overlays**: buttons, text fields, list rows, menus, dialogs and the rest, each wrapping an
  nsh/base component and adding only its look.
- **Themes**: a platform theme by default on each platform (Apple, WinUI, Material); on Linux and the Web,
  Shell UI, App X Shell's own look built on Ink, with each shell's color as its accent; and user themes that can
  be imported like VS Code themes.
- **kit**: the larger components apps need, such as a data table or a diff view, built only from ui's public parts;
  none is built yet.

## Design docs

Written for contributors and agents, in English:

- [API Reference](docs/reference/README.md): public props, types, defaults and runnable examples (also generates the `skills/appxshell-ui` agent skill)
- [Design overview](docs/design/README.md): goals, principles, and what native feel means on each platform
- [Shell UI and brand visual language](docs/design/shell-ui.md): Ink on Paper, Optical Glass, single product seal and organization-wide temperament
- [Visual foundations](docs/design/foundations.md): color discipline, 7-step type scale, CJK fallbacks, concentric geometry, 5-layer elevation and density
- [Interaction, motion and overlays](docs/design/interaction-and-motion.md): 8-state matrix, keyboard and IME, motion choreography, overlay decision tree and accessibility
- [Tokens and themes](docs/design/tokens-and-themes.md): tokens, the theme file, import and checks
- [Component tiers](docs/design/components.md): what each tier holds, the atoms and overlays, roles and keys
- [Architecture](docs/ARCHITECTURE.md): how the code is organised and how components are admitted

## Where it sits

- Shells (DSH Shell and others) are built on top of ui.xshell.
- [link.xshell](https://github.com/appxshell/link) handles connections between devices. ui.xshell and link.xshell
  together are the platform layer.
- NSH provides native windows, updates, navigation and system features.

## License

Apache-2.0. The "App X Shell" name and logo are not licensed under Apache-2.0 (see [NOTICE](NOTICE)).
