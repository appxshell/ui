<!-- Generated from docs/reference/theme.md by `bun run fix`. Do not edit by hand. -->

# Theme

Runtime theme application, unified application `Preferences` (`appearance`, `theme`, `accent`, `locale`, `contrast`, `motion`, `density`, `haptics`, `material`), window backdrop helpers, native mobile control registration, and pure theme resolution/validation (`xshell-ui`, `xshell-ui/theme`, `xshell-ui/themes/*`).

## Usage

Configure all user-facing display & accessibility preferences atomically via `applyPreferences()`, or apply a `.theme.json` directly via `applyTheme()`, sync native desktop window backdrops, or validate and resolve themes.

Search terms: applyPreferences, resetPreferences, currentPreferences, applyTheme, dark mode, accent, locale, motion, haptics, density, high contrast, material, clarity, preset, shellui, apple, winui, material, windowBackdrop, registerNativeControls, validateTheme, resolveTheme.

## When not to use

| Need                                     | Use instead                                        |
| ---------------------------------------- | -------------------------------------------------- |
| Styling one panel or layer material      | `Surface` (`layer`, `variant="inset"`, `material`) |
| Adding translucent material to a button  | `Button` / `IconButton` (`material`)               |
| Reading component visual styles directly | Let `xshell-ui` components resolve their own looks |

## API

### Functions (`xshell-ui`)

| Name                     | Type                                                                           | Default                     | Description                                                                                                                                                                                              |
| ------------------------ | ------------------------------------------------------------------------------ | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `applyPreferences`       | `(patch?: PreferencesPatch, options?: ApplyPreferencesOptions) => Preferences` | `DEFAULT_PREFERENCES`       | Atomically applies appearance (`setColorScheme`), theme & accent (`applyTheme`), locale, contrast, motion strength, density, haptics, and global optical material defaults in one `batch()`.             |
| `resetPreferences`       | `(options?: ApplyPreferencesOptions) => Preferences`                           | `DEFAULT_PREFERENCES`       | Resets every preference domain back to `DEFAULT_PREFERENCES`.                                                                                                                                            |
| `currentPreferences`     | `() => Preferences`                                                            | `DEFAULT_PREFERENCES`       | Reactive serializable snapshot of the active `Preferences` (safe to persist in `nsh/storage`).                                                                                                           |
| `activeLocale`           | `() => string`                                                                 | NSH `locale()`              | Effective BCP-47 locale honoring `Preferences.locale` (`"system"` delegates to NSH `locale()`). Built-in component words and announcements follow it (English, Simplified Chinese, Traditional Chinese). |
| `effectiveMotionMode`    | `() => "full" \| "reduced" \| "none"`                                          | `"full"`                    | Effective motion strength honoring `Preferences.motion` and OS `reduceMotion()`.                                                                                                                         |
| `isHapticsEnabled`       | `() => boolean`                                                                | `true`                      | Whether mobile haptic feedback is active under `Preferences.haptics`.                                                                                                                                    |
| `currentDensity`         | `() => DensityPreference`                                                      | `"auto"`                    | Active density preference (`"auto" \| "compact" \| "comfortable" \| "touch"`).                                                                                                                           |
| `isMaterialEnabled`      | `() => boolean`                                                                | `true`                      | Global transparency flag (`false` = Reduce Transparency, degrading all materials and window backdrops to solid).                                                                                         |
| `applyTheme`             | `(file?: ThemeFile, options?: ApplyOptions) => ResolvedTheme`                  | `defaultTheme(platform.os)` | Low-level theme applier updating NSH `setTheme` and fine-grained reactive theme signals in one `batch()`.                                                                                                |
| `windowBackdrop`         | `() => WindowBackdrop`                                                         | `"none"`                    | Returns the active theme's effective desktop window backdrop (`"none"`, `"window"`, `"sidebar"`, `"popover"`, `"hud"`).                                                                                  |
| `windowProps`            | `() => { backdrop: WindowBackdrop }`                                           | `{ backdrop: "none" }`      | Convenience prop bag for NSH `<Window {...windowProps()}>`.                                                                                                                                              |
| `registerNativeControls` | `(adapter: NativeControlsAdapter \| null) => void`                             | `null`                      | Registers an optional native mobile controls adapter (e.g. `import("nsh-system-controls")`) so `Switch`, `SegmentedControl`, and `DateTimeField` delegate to OS controls on matching platform themes.    |
| `hasNativeControlHost`   | `() => boolean`                                                                | —                           | Returns `true` on non-terminal iOS and Android hosts capable of hosting native mobile controls.                                                                                                          |

### `Preferences` & `MaterialPreferences`

| Name         | Type                                                     | Default                        | Description                                                                                                                                                                                                                       |
| ------------ | -------------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `appearance` | `"system" \| "light" \| "dark"`                          | `"system"`                     | Light/dark color scheme synced to NSH `setColorScheme()`.                                                                                                                                                                         |
| `theme`      | `string`                                                 | `"system"`                     | Theme key (`"system"`, `"shellui"`, `"apple"`, `"winui"`, `"material"`, or a user theme `ui.id`/`ui.name`).                                                                                                                       |
| `accent`     | `"theme" \| "system" \| { light: string; dark: string }` | `"theme"`                      | Accent color source (`"theme"` keeps preset accent, `"system"` follows OS accent, or custom OKLCH pair).                                                                                                                          |
| `locale`     | `"system" \| string`                                     | `"system"`                     | BCP-47 locale override read by `activeLocale()` (`Progress`, `Slider`, `DateTimeField`, built-in component words and announcements, etc.). An app lists its languages in `nsh.json` (`locales`) so NSH bundles their locale data. |
| `contrast`   | `"system" \| "normal" \| "high"`                         | `"system"`                     | High-contrast mode (`"high"` enables high-contrast tokens and forces all translucent materials solid).                                                                                                                            |
| `motion`     | `"system" \| "full" \| "reduced" \| "none"`              | `"system"`                     | Motion strength (`"full"` springs, `"reduced"` subtle 120ms fades without bounce, `"none"` instant 0ms).                                                                                                                          |
| `density`    | `"auto" \| "compact" \| "comfortable" \| "touch"`        | `"auto"`                       | Pointer vs touch sizing and spacing density.                                                                                                                                                                                      |
| `haptics`    | `boolean`                                                | `true`                         | Enables or suppresses mobile `haptic()` feedback.                                                                                                                                                                                 |
| `material`   | `{ enabled, clarity, intensity, backend }`               | `DEFAULT_MATERIAL_PREFERENCES` | Global defaults for transparency (`enabled`), Liquid Glass clarity (`"regular" \| "clear"`), thickness (`intensity`), and `backend`.                                                                                              |

### `ApplyOptions`

| Name             | Type                              | Default        | Description                                                                                                                 |
| ---------------- | --------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `accent`         | `{ light: string; dark: string }` | theme default  | Overrides `primary` with the shell's product accent in light and dark appearances (OKLCH).                                  |
| `contrastHigh`   | `boolean`                         | `false`        | Enables high-contrast token overrides and degrades translucent glass/system layers to solid.                                |
| `touch`          | `boolean`                         | `phone \| pad` | Overrides pointer vs touch control sizing.                                                                                  |
| `nativeControls` | `boolean`                         | `true`         | Allows registered native mobile controls when the active theme matches the host OS (`Apple` on iOS, `Material` on Android). |

### Constants & Registry (`xshell-ui`)

| Name                           | Type                                       | Default | Description                                                                                                                                   |
| ------------------------------ | ------------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `DEFAULT_PREFERENCES`          | `Preferences`                              | —       | Default application preferences snapshot (`appearance: "system"`, `theme: "system"`, `material: DEFAULT_MATERIAL_PREFERENCES`, etc.).         |
| `DEFAULT_MATERIAL_PREFERENCES` | `MaterialPreferences`                      | —       | Default optical material preferences (`enabled: true`, `clarity: "regular"`, `intensity: "regular"`, `backend: "auto"`).                      |
| `SURFACE_MATERIAL_WGSL`        | `string`                                   | —       | Unified cross-platform WGSL material Uber-Shader (quarter-circle edge lens, dual Gaussian blur on glass, dispersion, grain, dim).             |
| `MATERIAL_PRESETS`             | `readonly MaterialPreset[]`                | —       | All 7 named optical material presets: 4 Liquid Glass (`glass-clear`, `glass`, `mist`, `frosted`) + 3 specialty (`acrylic`, `smoked`, `mica`). |
| `MATERIAL_CLARITIES`           | `readonly MaterialClarity[]`               | —       | Optical clarity modes (`"regular"`, `"clear"`) for Liquid Glass materials and global preferences.                                             |
| `MATERIAL_INTENSITIES`         | `readonly MaterialIntensity[]`             | —       | Discrete optical thickness tiers (`ultraThin`, `thin`, `regular`, `thick`).                                                                   |
| `MATERIAL_INTENSITY_FACTOR`    | `Record<MaterialIntensity, number>`        | —       | Canonical normalized `0..1` intensities (`0.15`, `0.35`, `0.5`, `0.85`) for the 4 intensity tiers.                                            |
| `materialIntensityFactor`      | `(intensity?: SurfaceIntensity) => number` | `0.5`   | Resolves a tier name or numeric `0..1` intensity to a clamped normalized factor.                                                              |
| `MATERIAL_REGISTRY`            | `Record<MaterialPreset, MaterialSpec>`     | —       | Canonical cross-platform Native / WGSL / CSS parameter table for all 7 named material presets.                                                |
| `edgeFadeMask`                 | `(options?: EdgeFadeOptions) => ViewStyle` | —       | OKLCH linear-gradient `maskImage` helper for horizontal/vertical edge fade on overflowing containers.                                         |

### Presets (`xshell-ui/themes/*`)

| Specifier                   | Theme                                                | Default host         |
| --------------------------- | ---------------------------------------------------- | -------------------- |
| `xshell-ui/themes/shellui`  | Shell UI (App X Shell brand theme extending Ink)     | Linux, Web, terminal |
| `xshell-ui/themes/apple`    | Apple (macOS / iOS Liquid Glass & vibrancy)          | macOS, iOS           |
| `xshell-ui/themes/winui`    | WinUI 3 (Windows 11 Mica & beveled strokes)          | Windows              |
| `xshell-ui/themes/material` | Material 3 (dynamic tonal surfaces from primary hue) | Android              |

### Pure Theme Engine (`xshell-ui/theme`)

| Name                       | Type                                                                                  | Description                                                                                                                                                                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resolveTheme`             | `(file: ThemeFile, options?: ResolveOptions) => ResolvedTheme`                        | Resolves inheritance, modes, dynamic surfaces, relative OKLCH expressions, and legibility guarantees.                                                                                                                                                               |
| `validateTheme`            | `(text: string, options?: ResolveOptions) => ValidationResult & { file?: ThemeFile }` | Validates format, safety, OKLCH compliance, token references, `ui.controls` enums/ranges, and WCAG contrast.                                                                                                                                                        |
| `defaultTheme`             | `(os: OS) => ThemeFile`                                                               | Returns the default built-in theme for a target OS.                                                                                                                                                                                                                 |
| `normalizeMaterialProp`    | `(prop, fallback, defaultClarity?) => NormalizedMaterial`                             | Normalizes `MaterialProp` (`boolean \| Material \| MaterialOptions`) against a fallback preset and global clarity preference.                                                                                                                                       |
| `applyMaterialOptics`      | `(spec, optics, clarity?) => MaterialSpec`                                            | Applies clarity (`"clear"`) and fine-grained per-instance optical overrides (`blur`, `refract`, `tintScale`, etc.) onto a `MaterialSpec`.                                                                                                                           |
| `resolveMaterialIntensity` | `(spec, intensity) => MaterialSpec`                                                   | Scales a `MaterialSpec` across WGSL, CSS, and iOS `UIBlurEffect` along the normalized `0..1` slider using Apple's dual-exponential curves (`clear`: blur-only `1.35→15.20pt`; `regular`: `2.4→18.71pt` + progressive opacity).                                      |
| `resolveGlassTransfer`     | `(preset, dark, intensity?, clarity?) => GlassTransferModel`                          | Computes Apple's luminance/chroma split face transfer (`emission`, `transmittance`, `lumaLift`, `chromaGain`), super-SDR chromatic glint target and direction, and orthogonal dark contour for Liquid Glass presets.                                                |
| `liquidGlassBlur`          | `(kind: "clear" \| "regular", t: number) => number`                                   | Evaluates Apple's measured dual-exponential Liquid Glass blur curve at slider position `t ∈ [0, 1]`.                                                                                                                                                                |
| `resolveBlurKernel`        | `(preset, blur, intensity?) => BlurKernel`                                            | Resolves the WGSL blur kernel: sharp core weight and sigma plus wide-layer sigma, in points. The `glass` core grows from 27% at 50% to 86% at 0%; at 100% both presets are a single Gaussian.                                                                       |
| `resolveCssBlurRadius`     | `(blur: number) => number`                                                            | Maps a WGSL blur radius to its visually equivalent CSS Gaussian `backdropFilter` radius (`0.01px` at clear 0%, `0.2px` at regular 0%, `~4.32px` at regular 50%, `0.88×` at `≥ 16pt`).                                                                               |
| `resolveMaterialPath`      | `(preset, host, options?) => MaterialPath`                                            | Routes a named material preset to `"native" \| "shader" \| "css" \| "solid"` honoring optics & explicit `backend`.                                                                                                                                                  |
| `resolvePlatformBackdrop`  | `(os, spec, host, slot?) => PlatformBackdropSpec`                                     | Computes platform blur-path backdrop props (`ios.backdropMaterial`, `macos.backdrop`, `windows.backdrop`).                                                                                                                                                          |
| `resolveCssBackdropFilter` | `(os, spec, saturate, gain?, contrast?, cssBlur?) => string`                          | Returns exact CSS `blur(Npx) [brightness(G)] saturate(M%)` string.                                                                                                                                                                                                  |
| `resolveCssMaterialStyle`  | `(os, spec, dark, intensity?, dense?) => CssMaterialStyle`                            | Generates calibrated CSS `backdropFilter`, directional `backgroundImage`, multi-layer OKLCH `boxShadow` / `rimShadow` / `outerShadow`, and Apple `maskImage` tint-stripper. `dense` (`0..1`, from `resolveGlassTransfer`) blends in the dual-layer blur of `glass`. |
| `MATERIAL_REGISTRY`        | `Record<MaterialPreset, MaterialSpec>`                                                | Canonical Native / WGSL / CSS recipe table for all 7 named material presets.                                                                                                                                                                                        |
| `DEFAULT_LAYER_MATERIAL`   | `Record<Layer, MaterialPreset>`                                                       | Default translucent material preset per stacking layer.                                                                                                                                                                                                             |
| `IOS_BLUR_FULL_RADIUS`     | `30`                                                                                  | Full-strength `UIBlurEffect` blur radius in points on iOS.                                                                                                                                                                                                          |

## Examples

```tsx
import { Window } from "nsh/desktop";
import { applyPreferences, Button, Surface, windowProps } from "xshell-ui";

applyPreferences({
  appearance: "dark",
  theme: "shellui",
  accent: {
    light: "oklch(0.5915 0.2202 269.602)",
    dark: "oklch(0.6938 0.1604 272.175)",
  },
  motion: "full",
  material: { enabled: true, clarity: "clear" },
});

export function Root() {
  return (
    <Window id="main" {...windowProps()}>
      <Surface layer="base" class="p-4">
        <Button variant="primary" material label="Launch" />
      </Surface>
    </Window>
  );
}
```
