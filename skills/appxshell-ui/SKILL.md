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
2. **Call `applyPreferences()` (or `applyTheme()`) once at startup and on live switches.** Point the app's `nsh.json` `"theme"` at a copy of `theme/app-theme.json` so `nsh check` recognizes `xshell-ui` token classes; at runtime `applyPreferences()` synchronizes appearance, theme, product accent, locale, contrast, motion strength, density, haptics, and global material defaults in one batch. Pass `{...windowProps()}` on desktop `<Window>` to enable native Mica / Sidebar vibrancy.
3. **Never pass `size="sm" | "md" | "lg"` on controls.** Controls follow the active theme's Pointer (desktop) vs Touch (mobile) sizing automatically; pass `class` or `style` for layout overrides. Only vector primitives (`Icon`, `Spinner`) take numeric `size?: number`.
4. **Keep state on the right control.**
   - `Button` / `IconButton` perform one-shot actions only and have no `selected` prop; use `Toggle`, `ToggleGroup`, `SegmentedControl`, or `ListRow` for held state. Use `material` orthogonally to `variant` for translucent glass buttons (`material`, `material="glass-clear"`, or `material={{ kind, blur, refract, ... }}`). Every material takes `intensity` and follows the user's setting; the derived ones (`mist` to `mica`) are built on `glass` at 50%. For the one button that has to stand out use `variant="primary"` with `material="glass-tinted"`; the app picks its look once with `applyPreferences({ material: { style } })` (`crystal`, `lens` or `glaze`). A material button inside a `Bar` or overlay draws solid.
   - `Switch` and `Checkbox` / `CheckboxGroup` have no `invalid` prop; report validation errors on `Field` or entry controls (`TextField`, `Select`, `DateTimeField`, `RadioGroup`).
5. **Omit `tone` on icons inside `Button` / `IconButton`.** `Button` and `IconButton` provide `ForegroundTokenContext` so child `<Icon>` and `<Spinner>` automatically inherit `primary-foreground`, `destructive-foreground`, etc. Never hardcode `tone="inverse"` on a button icon.
6. **Pick a component, never a layer or a material.** Use `<Card>` for content groups, `<Card variant="inset">` for recessed wells, `<Bar>` for top bars, sidebars, bottom bars and floating toolbars, and the class `bg-layer-base-bg` on the root `View`. The theme decides their material, so neither takes a `material` prop. `Dialog`, `Sheet`, `Popover`, `Menu`, `Tooltip`, `Toast`, and `Select` popups draw their own layer; never wrap them in a `Card` or `Bar`.
7. **Register optional mobile native controls in the host app.** `xshell-ui` ships with zero native dependencies; mobile apps that install `nsh-system-controls` call `registerNativeControls(mod)` at startup.
8. **Use OKLCH for every custom accent or theme color.** Pass `oklch(...)` values to `applyTheme(preset, { accent: { light, dark } })`; never `#hex`, `rgb()`, `rgba()`, or `hsl()`.

## Verify

Run `nsh check` and `nsh test` in the consuming app, and inspect changed screens on at least one desktop target and one mobile target across Light/Dark and your target themes.
