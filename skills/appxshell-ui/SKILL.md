---
name: appxshell-ui
description: How to build interfaces with ui.xshell (`xshell-ui`), App X Shell's shared NSH component and theme library. Use when an NSH app imports `xshell-ui`, `xshell-ui/theme`, or `xshell-ui/themes/*`, chooses atoms/overlays, wires themes or product accents, or styles surfaces and motion. Not for modifying ui.xshell itself (see the repository's AGENTS.md and appxshell/skills).
---

# Using ui.xshell (`xshell-ui`)

Start from [references/components.md](references/components.md) to pick the right component, then read its individual reference file before writing JSX. Every API name, prop type and default lives there.

## When this applies

An NSH project whose `nsh.json` depends on `xshell-ui` (installed via `nsh add github:appxshell/ui`).

## Rules agents most often get wrong

1. **Import only public exports.** Import components and helpers from `"xshell-ui"`, pure theme utilities from `"xshell-ui/theme"`, and presets from `"xshell-ui/themes/{shellui,apple,winui,material}"`. Never reach into internal repository paths.
2. **Call `applyPreferences()` (or `applyTheme()`) once at startup and on live switches.** Point the app's `nsh.json` `"theme"` at a copy of `theme/app-theme.json` so `nsh check` recognizes `xshell-ui` token classes; at runtime `applyPreferences()` synchronizes appearance, theme, product accent, locale, contrast, motion strength, density, and haptics in one batch.
3. **Never pass `size="sm" | "md" | "lg"` on controls.** Controls follow the active theme's Pointer (desktop) vs Touch (mobile) sizing automatically; pass `class` or `style` for layout overrides. Only vector primitives (`Icon`, `Spinner`) take numeric `size?: number`.
4. **Keep state on the right control.**
   - `Button` / `IconButton` perform one-shot actions only and have no `selected` prop; use `Toggle`, `ToggleGroup`, `SegmentedControl`, or `ListRow` for held state. `SegmentedControl` also switches between the views of a page: show the content of the chosen one with `<If>`. Put `ListRow`s in a `ListGroup`, which sets their distances; add no margin or padding of your own.
   - `Switch` and `Checkbox` / `CheckboxGroup` have no `invalid` prop; put the message in a `FieldError`, which marks the control as invalid by itself.
   - Build a form item from parts: `<Field><FieldLabel>…</FieldLabel><Input /><FieldError>{error()}</FieldError></Field>`. `Checkbox` and `Switch` have no `label`: put a `FieldLabel` beside them in a `<Field orientation="horizontal">`, or give them an `accessibilityLabel` in a `ListRow`.
5. **Omit `tone` on icons inside `Button` / `IconButton`.** `Button` and `IconButton` provide `ForegroundTokenContext` so child `<Icon>` and `<Spinner>` automatically inherit `primary-foreground`, `destructive-foreground`, etc. Never hardcode `tone="inverse"` on a button icon.
6. **Pick a component, never a layer.** Use `<Card>` for content groups, `<Panel edge="top">` (or `bottom`, `left`, `right`) for title bars, bottom bars and sidebars, and a plain `<Panel>` for floating toolbars. The root `View` uses `bg-background`. The theme decides how each one is drawn. `ScrollEdge` holds controls that float at the edge of a scroll view, and shades the content that passes under them. `Dialog`, `AlertDialog`, `Sheet`, `Popover`, `Menu`, `Tooltip`, `Toast`, and `Select` popups draw their own layer; never wrap them in a `Card` or `Panel`.
7. **Pick an overlay by what the user does in it.** A task they may leave: `Dialog`, or `Sheet` at the edge. A question before an action that can't be undone: `AlertDialog`, with the question as `title`, the action's name as `confirmLabel` and its Promise from `onConfirm`; never build one from a `Dialog`. Something small beside its trigger: `Popover`. Actions: `Menu`. A name or a few words: `Tooltip`. What happened: `Toast`, with Undo where the action can be undone, instead of asking first. While there is unsaved work, turn `closeOn*` off and ask from `onCancel`.
8. **Pick a chooser by how the user finds the thing.** A value from a list they know: `Select`, or `RadioGroup` and `SegmentedControl` while the options fit in view. A value they type to find, or several: `Combobox`. An action of one button: `Menu`. Any action of the app, by name: `Command` in a `Dialog`. A place in a flat list: `ListRow`; in folders: `Tree`; a section that opens in place: `Collapsible`. `Command` and `Toolbar` draw no surface: put a `Toolbar` in a `Panel`. A person is an `Avatar`, never initials in a `View`.
9. **Glass is a prop, and a rare one.** Every component with a surface of its own takes `glass`; `variant` and `tone` keep deciding the color. Use it for what floats over scrolling content or a picture, and `glass="clear"` on pictures and video only, never for a `Card`, `Sheet` or `Menu` full of text. Glass does not stack: no glass control inside a glass `Panel`, and no more than a dozen blurs on one screen, because Android slows down sharply past that. Never write `glassEffect` or `backdropFilter` yourself.
10. **Register optional mobile native controls in the host app.** `xshell-ui` ships with zero native dependencies; mobile apps that install `nsh-system-controls` call `registerNativeControls(mod)` at startup.
11. **Use OKLCH for every custom accent or theme color.** Pass `oklch(...)` values to `applyTheme(preset, { accent: { light, dark } })`; never `#hex`, `rgb()`, `rgba()`, or `hsl()`.

## Verify

Run `nsh check` and `nsh test` in the consuming app, and inspect changed screens on at least one desktop target and one mobile target across Light/Dark and your target themes.
