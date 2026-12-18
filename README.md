# ui.xshell

English | [简体中文](README.zh.md)

![ui.xshell](docs/social-preview.png)

Interface components and the app template for App X Shell. Every shell builds its interface from here, so theming and customization live in this layer, while each platform keeps its native look.

ui.xshell will come from shadcn-nsh, which will move here and be renamed. Until then this repository only holds the plan; nothing has been moved yet.

## Where it sits

- Shells (DSH Shell and others) are built on top of ui.xshell.
- [Link Shell](https://github.com/appxshell/link-shell) handles connections between devices.
- NSH provides native windows, updates, navigation and system features.

## License

Apache-2.0. The "App X Shell" name and logo are not licensed under Apache-2.0 (see [NOTICE](NOTICE)).
