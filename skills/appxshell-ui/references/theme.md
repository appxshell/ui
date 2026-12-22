<!-- Generated from docs/reference/theme.md by `bun run fix`. Do not edit by hand. -->

# Theme

Runtime theme application, window backdrop helpers, native mobile control registration, and pure theme resolution/validation (`xshell-ui`, `xshell-ui/theme`, `xshell-ui/themes/*`).

## Usage

Apply a built-in or user theme to the current NSH window, override the product accent color, toggle high-contrast or touch sizing, sync native desktop window backdrops, or validate and resolve `.theme.json` files.

Search terms: applyTheme, dark mode, accent, high contrast, preset, shellui, apple, winui, material, windowBackdrop, registerNativeControls, validateTheme, resolveTheme.

## When not to use

| Need                                             | Use instead                                                 |
| ------------------------------------------------ | ----------------------------------------------------------- |
| Styling one panel or layer backdrop              | `Surface` (`layer`, `variant="inset"`, `glass`)             |
| Checking light/dark mode or switching appearance | NSH `colorScheme()` and `setColorScheme("light" \| "dark")` |
| Reading component visual styles directly         | Let `xshell-ui` components resolve their own looks          |

## API

### Functions (`xshell-ui`)

| Name                     | Type                                                          | Default                     | Description                                                                                                                                                                                           |
| ------------------------ | ------------------------------------------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `applyTheme`             | `(file?: ThemeFile, options?: ApplyOptions) => ResolvedTheme` | `defaultTheme(platform.os)` | Applies a theme via NSH `setTheme` and updates fine-grained reactive theme signals in one `batch()`. Safe to call repeatedly when switching themes or accents.                                        |
| `windowBackdrop`         | `() => WindowBackdrop`                                        | `"none"`                    | Returns the active theme's effective desktop window backdrop (`"none"`, `"window"`, `"sidebar"`, `"popover"`, `"hud"`).                                                                               |
| `windowProps`            | `() => { backdrop: WindowBackdrop }`                          | `{ backdrop: "none" }`      | Convenience prop bag for NSH `<Window {...windowProps()}>`.                                                                                                                                           |
| `registerNativeControls` | `(adapter: NativeControlsAdapter \| null) => void`            | `null`                      | Registers an optional native mobile controls adapter (e.g. `import("nsh-system-controls")`) so `Switch`, `SegmentedControl`, and `DateTimeField` delegate to OS controls on matching platform themes. |
| `hasNativeControlHost`   | `() => boolean`                                               | —                           | Returns `true` on non-terminal iOS and Android hosts capable of hosting native mobile controls.                                                                                                       |

### `ApplyOptions`

| Name             | Type                              | Default        | Description                                                                                                                 |
| ---------------- | --------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `accent`         | `{ light: string; dark: string }` | theme default  | Overrides `primary` with the shell's product accent in light and dark appearances (OKLCH).                                  |
| `contrastHigh`   | `boolean`                         | `false`        | Enables high-contrast token overrides and degrades translucent glass/system layers to solid.                                |
| `touch`          | `boolean`                         | `phone \| pad` | Overrides pointer vs touch control sizing.                                                                                  |
| `nativeControls` | `boolean`                         | `true`         | Allows registered native mobile controls when the active theme matches the host OS (`Apple` on iOS, `Material` on Android). |

### Constants (`xshell-ui`)

| Name                 | Type     | Default | Description                                                                                          |
| -------------------- | -------- | ------- | ---------------------------------------------------------------------------------------------------- |
| `OPTICAL_GLASS_WGSL` | `string` | —       | Cross-platform 36-tap Golden-Angle Vogel disk + IGN + rounded-box SDF refraction WGSL shader source. |

### Presets (`xshell-ui/themes/*`)

| Specifier                   | Theme                                                | Default host         |
| --------------------------- | ---------------------------------------------------- | -------------------- |
| `xshell-ui/themes/shellui`  | Shell UI (App X Shell brand theme extending Ink)     | Linux, Web, terminal |
| `xshell-ui/themes/apple`    | Apple (macOS / iOS Liquid Glass & vibrancy)          | macOS, iOS           |
| `xshell-ui/themes/winui`    | WinUI 3 (Windows 11 Mica & beveled strokes)          | Windows              |
| `xshell-ui/themes/material` | Material 3 (dynamic tonal surfaces from primary hue) | Android              |

### Pure Theme Engine (`xshell-ui/theme`)

| Name                      | Type                                                                                  | Description                                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `resolveTheme`            | `(file: ThemeFile, options?: ResolveOptions) => ResolvedTheme`                        | Resolves inheritance, modes, dynamic surfaces, relative OKLCH expressions, and legibility guarantees.        |
| `validateTheme`           | `(text: string, options?: ResolveOptions) => ValidationResult & { file?: ThemeFile }` | Validates format, safety, OKLCH compliance, token references, `ui.controls` enums/ranges, and WCAG contrast. |
| `defaultTheme`            | `(os: OS) => ThemeFile`                                                               | Returns the default built-in theme for a target OS.                                                          |
| `glassPath`               | `(host: GlassHost) => GlassPath`                                                      | Returns `"native" \| "shader" \| "blur" \| "solid"` for a host capability tuple.                             |
| `resolvePlatformBackdrop` | `(os, layer, spec, host, slot?) => PlatformBackdropSpec`                              | Computes platform blur-path backdrop props (`ios.backdropMaterial`, `macos.backdrop`, `windows.backdrop`).   |
| `resolveBlurFilter`       | `(os, spec, saturate) => string`                                                      | Returns fixed `blur(30px)` on iOS or `blur(Npx) saturate(M%)` elsewhere.                                     |
| `GLASS_CLARITIES`         | `Record<GlassClarity, GlassClaritySpec>`                                              | Theme-layer clarity table (`clear`, `regular`, `frosted`, `bar`).                                            |
| `DEFAULT_LAYER_CLARITY`   | `Record<Layer, GlassClarity>`                                                         | Default clarity tier per stacking layer.                                                                     |
| `IOS_BLUR_FULL_RADIUS`    | `30`                                                                                  | Full-strength `UIBlurEffect` blur radius in points on iOS.                                                   |

## Examples

```tsx
import { setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Surface, windowProps } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

setColorScheme("dark");
applyTheme(shellUi, {
  accent: {
    light: "oklch(0.5915 0.2202 269.602)",
    dark: "oklch(0.6938 0.1604 272.175)",
  },
});

export function Root() {
  return (
    <Window id="main" {...windowProps()}>
      <Surface layer="base" class="p-4" />
    </Window>
  );
}
```
