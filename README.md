# ui.xshell

English | [简体中文](README.zh.md)

![ui.xshell](docs/social-preview.png)

The interface components, themes and styles every App X Shell app builds from. The same app code feels like the
platform's own app on macOS, iOS, Windows, Android, Linux and the Web, and users can switch themes or import their own.

ui.xshell is written from scratch for [NSH](https://nsh.dev), with shadcn-nsh as experience rather than a starting
point. The first pieces are in: the Shell UI and Apple themes and three components (Button, TextField, ListRow), with
nothing released yet. Until ui.xshell is ready, App X Shell apps keep using shadcn-nsh.

## What it holds

- **22 atoms and 6 overlays**: buttons, text fields, list rows, menus, dialogs and the rest, each wrapping an
  nsh/base component and adding only its look.
- **Themes and styles**: a platform theme by default on each platform (Apple, WinUI, Material); on Linux and the Web,
  Shell UI, App X Shell's own look built on Ink, with each shell's color as its accent; and user themes that can
  be imported like VS Code themes.
- **kit**: the larger components apps need, such as a data table or a diff view, built only from ui's public parts.

## Design docs

Written for contributors and agents, in English:

- [Design overview](docs/design/README.md): goals, principles, and what native feel means on each platform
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
