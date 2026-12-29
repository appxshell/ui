<!-- Generated from docs/reference/theme.md by `bun run fix`. Do not edit by hand. -->

# Theme

Runtime theme application, unified application `Preferences` (`appearance`, `theme`, `accent`, `locale`, `contrast`, `motion`, `density`, `haptics`, `material`), window backdrop helpers, native mobile control registration, and pure theme resolution/validation (`xshell-ui`, `xshell-ui/theme`, `xshell-ui/themes/*`).

## Usage

Configure all user-facing display & accessibility preferences atomically via `applyPreferences()`, or apply a `.theme.json` directly via `applyTheme()`, sync native desktop window backdrops, or validate and resolve themes.

Search terms: applyPreferences, resetPreferences, currentPreferences, applyTheme, dark mode, accent, locale, motion, haptics, density, high contrast, material, cover, MaterialScope, base material, derived material, intensity, preset, shellui, apple, winui, material, windowBackdrop, registerNativeControls, validateTheme, resolveTheme.

## When not to use

| Need                                     | Use instead                                        |
| ---------------------------------------- | -------------------------------------------------- |
| Grouping content or building window bars | `Card`, or `Panel` with an `edge`                  |
| One denser or clearer control            | The `cover` of that control                        |
| A pane of material on a picture          | `Panel`                                            |
| Reading component visual styles directly | Let `xshell-ui` components resolve their own looks |

## API

### Functions (`xshell-ui`)

| Name                     | Type                                                                           | Default                     | Description                                                                                                                                                                                                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------ | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `applyPreferences`       | `(patch?: PreferencesPatch, options?: ApplyPreferencesOptions) => Preferences` | `DEFAULT_PREFERENCES`       | Atomically applies appearance (`setColorScheme`), theme & accent (`applyTheme`), locale, contrast, motion strength, density, haptics, and global optical material defaults in one `batch()`.                                                                                           |
| `resetPreferences`       | `(options?: ApplyPreferencesOptions) => Preferences`                           | `DEFAULT_PREFERENCES`       | Resets every preference domain back to `DEFAULT_PREFERENCES`.                                                                                                                                                                                                                          |
| `currentPreferences`     | `() => Preferences`                                                            | `DEFAULT_PREFERENCES`       | Reactive serializable snapshot of the active `Preferences` (safe to persist in `nsh/storage`).                                                                                                                                                                                         |
| `activeLocale`           | `() => string`                                                                 | NSH `locale()`              | Effective BCP-47 locale honoring `Preferences.locale` (`"system"` delegates to NSH `locale()`). Built-in component words and announcements follow it (English, Simplified Chinese, Traditional Chinese).                                                                               |
| `effectiveMotionMode`    | `() => "full" \| "reduced" \| "none"`                                          | `"full"`                    | Effective motion strength honoring `Preferences.motion` and OS `reduceMotion()`.                                                                                                                                                                                                       |
| `isHapticsEnabled`       | `() => boolean`                                                                | `true`                      | Whether mobile haptic feedback is active under `Preferences.haptics`.                                                                                                                                                                                                                  |
| `currentDensity`         | `() => DensityPreference`                                                      | `"auto"`                    | Active density preference (`"auto" \| "compact" \| "comfortable" \| "touch"`).                                                                                                                                                                                                         |
| `applyTheme`             | `(file?: ThemeFile, options?: ApplyOptions) => ResolvedTheme`                  | `defaultTheme(platform.os)` | Low-level theme applier updating NSH `setTheme` and fine-grained reactive theme signals in one `batch()`.                                                                                                                                                                              |
| `windowBackdrop`         | `() => WindowBackdrop`                                                         | `"none"`                    | Returns the active theme's effective desktop window backdrop, which each desktop draws with the nearest material of its own, `"none"` under high contrast and while `Preferences.material.backend` is `"css"` or `"shader"` (`"none"`, `"window"`, `"sidebar"`, `"popover"`, `"hud"`). |
| `windowProps`            | `(material?: "mica" \| "acrylic") => { backdrop: WindowBackdrop }`             | `{ backdrop: "none" }`      | Prop bag for NSH `<Window {...windowProps()}>`: the theme's backdrop, or the system material you name (the real Mica and Acrylic on Windows 11, the nearest window material on macOS, `"none"` elsewhere).                                                                             |
| `registerNativeControls` | `(adapter: NativeControlsAdapter \| null) => void`                             | `null`                      | Registers an optional native mobile controls adapter (e.g. `import("nsh-system-controls")`) so `Switch`, `SegmentedControl`, and `DateTimeField` delegate to OS controls on matching platform themes.                                                                                  |
| `hasNativeControlHost`   | `() => boolean`                                                                | —                           | Returns `true` on non-terminal iOS and Android hosts capable of hosting native mobile controls.                                                                                                                                                                                        |
| `supportsNativeControls` | `() => boolean`                                                                | —                           | Whether the active theme draws with this host's native controls: the host has some and the theme is its own (Apple on iOS, Material on Android). Stays `true` while `ApplyOptions.nativeControls` turns them off, so a settings page can show the switch.                              |

### `Preferences` & `MaterialPreferences`

| Name         | Type                                                     | Default                        | Description                                                                                                                                                                                                                                                                                |
| ------------ | -------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `appearance` | `"system" \| "light" \| "dark"`                          | `"system"`                     | Light/dark color scheme synced to NSH `setColorScheme()`.                                                                                                                                                                                                                                  |
| `theme`      | `string`                                                 | `"system"`                     | Theme key (`"system"`, `"shellui"`, `"apple"`, `"winui"`, `"material"`, or a user theme `ui.id`/`ui.name`).                                                                                                                                                                                |
| `accent`     | `"theme" \| "system" \| { light: string; dark: string }` | `"theme"`                      | Accent color source (`"theme"` keeps preset accent, `"system"` follows OS accent, or custom OKLCH pair).                                                                                                                                                                                   |
| `locale`     | `"system" \| string`                                     | `"system"`                     | BCP-47 locale override read by `activeLocale()` (`Progress`, `Slider`, `DateTimeField`, built-in component words and announcements, etc.). An app lists its languages in `nsh.json` (`locales`) so NSH bundles their locale data.                                                          |
| `contrast`   | `"normal" \| "high"`                                     | `"normal"`                     | In-app high contrast (`"high"` enables high-contrast tokens and forces all translucent materials solid). NSH exposes neither Increase Contrast nor Reduce Transparency, so no value follows the system.                                                                                    |
| `motion`     | `"system" \| "full" \| "reduced" \| "none"`              | `"system"`                     | Motion strength (`"full"` springs, `"reduced"` short `duration-instant` fades without bounce, `"none"` instant 0ms).                                                                                                                                                                       |
| `density`    | `"auto" \| "compact" \| "comfortable" \| "touch"`        | `"auto"`                       | How large controls are: `"auto"` follows the device, `"comfortable"` is standard pointer sizing, `"compact"` lowers controls and rows and tightens padding (a phone or tablet keeps touch sizing), `"touch"` is touch sizing.                                                              |
| `haptics`    | `boolean`                                                | `true`                         | Enables or suppresses mobile `haptic()` feedback.                                                                                                                                                                                                                                          |
| `material`   | `{ intensity, backend }`                                 | `DEFAULT_MATERIAL_PREFERENCES` | The thickness of every material (`intensity`: a tier or `0..1`), and what draws it (`backend`: `"auto" \| "native" \| "shader" \| "css"`). Which parts are translucent is up to the theme: Shell UI's controls are glass, those of Apple, WinUI and Material have their system's own fill. |

### `MaterialScope`

`<MaterialScope>` gives one region its own material settings. Every control and `Panel` inside follows them. A prop left
out follows the scope around it, then `Preferences.material`. High contrast is
always opaque. Popups opened from the region follow it; Dialog, Sheet, Toast and Tooltip follow the app.

| Name        | Type                                      | Default                           | Description                  |
| ----------- | ----------------------------------------- | --------------------------------- | ---------------------------- |
| `intensity` | `MaterialIntensityValue`                  | the scope around it, or the app's | Thickness: a tier or `0..1`. |
| `backend`   | `"auto" \| "native" \| "shader" \| "css"` | the scope around it, or the app's | Which renderer draws it.     |
| `children`  | `JSX.Element`                             | —                                 | The region.                  |

### `ApplyOptions`

| Name             | Type                              | Default        | Description                                                                                                                          |
| ---------------- | --------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `accent`         | `{ light: string; dark: string }` | theme default  | Overrides `primary` with the shell's product accent in light and dark appearances (OKLCH). It gets as deep as the label on it needs. |
| `exactAccent`    | `boolean`                         | `false`        | Draws `accent` exactly as given. `applyPreferences({ accent: "system" })` sets it.                                                   |
| `contrastHigh`   | `boolean`                         | `false`        | Enables high-contrast token overrides and degrades translucent glass/system layers to solid.                                         |
| `touch`          | `boolean`                         | `phone \| pad` | Overrides pointer vs touch control sizing.                                                                                           |
| `compact`        | `boolean`                         | `false`        | Compact density: lower controls and rows, less padding. Touch sizing wins over it.                                                   |
| `nativeControls` | `boolean`                         | `true`         | Allows registered native mobile controls when the active theme matches the host OS (`Apple` on iOS, `Material` on Android).          |

### Constants & Registry (`xshell-ui`)

| Name                           | Type                                             | Default | Description                                                                                                                                            |
| ------------------------------ | ------------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DEFAULT_PREFERENCES`          | `Preferences`                                    | —       | Default application preferences snapshot (`appearance: "system"`, `theme: "system"`, `material: DEFAULT_MATERIAL_PREFERENCES`, etc.).                  |
| `DEFAULT_MATERIAL_PREFERENCES` | `MaterialPreferences`                            | —       | Default material preferences (`intensity: "regular"`, `backend: "auto"`).                                                                              |
| `BASE_MATERIALS`               | `readonly BaseMaterial[]`                        | —       | The two base materials (`glass-clear`, `glass`), fitted on native captures.                                                                            |
| `DERIVED_MATERIALS`            | `readonly DerivedMaterial[]`                     | —       | The materials derived from `glass` (`mist`, `frost`, `pearl`, `acrylic`, `linen`, `mica`), from see-through to nearly opaque. They follow `intensity`. |
| `MATERIAL_PRESETS`             | `readonly MaterialPreset[]`                      | —       | Every named material: `BASE_MATERIALS`, then `DERIVED_MATERIALS`.                                                                                      |
| `MATERIAL_INTENSITIES`         | `readonly MaterialIntensity[]`                   | —       | Thickness tiers of every material (`ultraThin`, `thin`, `regular`, `thick`).                                                                           |
| `MATERIAL_INTENSITY_FACTOR`    | `Record<MaterialIntensity, number>`              | —       | Canonical normalized `0..1` intensities (`0.15`, `0.35`, `0.5`, `0.85`) for the 4 intensity tiers.                                                     |
| `materialIntensityFactor`      | `(intensity?: MaterialIntensityValue) => number` | `0.5`   | Resolves a tier name or numeric `0..1` intensity to a clamped normalized factor.                                                                       |
| `MATERIAL_REGISTRY`            | `Record<MaterialPreset, MaterialSpec>`           | —       | Canonical cross-platform Native / WGSL / CSS parameter table of every named material.                                                                  |
| `edgeFadeMask`                 | `(options?: EdgeFadeOptions) => ViewStyle`       | —       | OKLCH linear-gradient `maskImage` helper for horizontal/vertical edge fade on overflowing containers.                                                  |

### Presets (`xshell-ui/themes/*`)

| Specifier                   | Theme                                                | Default host         |
| --------------------------- | ---------------------------------------------------- | -------------------- |
| `xshell-ui/themes/shellui`  | Shell UI (App X Shell brand theme extending Ink)     | Linux, Web, terminal |
| `xshell-ui/themes/apple`    | Apple (macOS / iOS Liquid Glass & vibrancy)          | macOS, iOS           |
| `xshell-ui/themes/winui`    | WinUI 3 (Windows 11 Mica & beveled strokes)          | Windows              |
| `xshell-ui/themes/material` | Material 3 (dynamic tonal surfaces from primary hue) | Android              |

### Pure Theme Engine (`xshell-ui/theme`)

| Name                       | Type                                                                                  | Description                                                                                                                                                                                                                                                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resolveTheme`             | `(file: ThemeFile, options?: ResolveOptions) => ResolvedTheme`                        | Resolves inheritance, modes, dynamic surfaces, relative OKLCH expressions, and legibility guarantees. `contrastHigh: true` also makes see-through quiet fills opaque.                                                                                                                                                            |
| `validateTheme`            | `(text: string, options?: ResolveOptions) => ValidationResult & { file?: ThemeFile }` | Validates format, safety, OKLCH compliance, token references, `ui.controls` enums/ranges, and WCAG contrast.                                                                                                                                                                                                                     |
| `defaultTheme`             | `(os: OS) => ThemeFile`                                                               | Returns the default built-in theme for a target OS.                                                                                                                                                                                                                                                                              |
| `withBlur`                 | `(spec: MaterialSpec, blur: number) => MaterialSpec`                                  | A material with a blur radius of its own in points, for the WGSL and CSS renderers.                                                                                                                                                                                                                                              |
| `resolveMaterialIntensity` | `(preset, spec, intensity) => MaterialSpec`                                           | Moves a material along the normalized `0..1` slider across WGSL, CSS, and iOS `UIBlurEffect` on Apple's dual-exponential curves (`glass-clear`: blur only, `1.35→15.20pt`; `glass`: `2.4→18.71pt` + progressive opacity). A derived material's blur follows the curve of `glass` in proportion and equals its recipe at `0.5`.   |
| `resolveGlassTransfer`     | `(preset, dark, intensity?) => GlassTransferModel`                                    | Computes the luminance/chroma split face transfer (`emission`, `transmittance`, `lumaLift`, `chromaGain`), glint target and direction, and dark contour. A derived material returns its recipe's face at `0.5` and thins or thickens elsewhere; for all but `glass-clear`, what shows through falls to a fifth from 50% to 100%. |
| `glassVeil`                | `(intensity) => number`                                                               | Opacity of the tint or fill that a derived material puts over the system's glass, relative to its recipe: `0.78` / `1` / `1.10` at 0%, 50% and 100%.                                                                                                                                                                             |
| `liquidGlassBlur`          | `(kind: "clear" \| "regular", t: number) => number`                                   | Evaluates Apple's measured dual-exponential Liquid Glass blur curve at slider position `t ∈ [0, 1]`.                                                                                                                                                                                                                             |
| `resolveBlurKernel`        | `(preset, blur, intensity?) => BlurKernel`                                            | Resolves the WGSL blur kernel: sharp core weight and sigma plus wide-layer sigma, in points. The `glass` core grows from 27% at 50% to 86% at 0%; at 100% both presets are a single Gaussian.                                                                                                                                    |
| `resolveCssBlurRadius`     | `(blur: number) => number`                                                            | Maps a WGSL blur radius to its visually equivalent CSS Gaussian `backdropFilter` radius (`0.01px` at clear 0%, `0.2px` at regular 0%, `~4.32px` at regular 50%, `0.88×` at `≥ 16pt`).                                                                                                                                            |
| `resolveMaterialPath`      | `(preset, host, options?) => MaterialPath`                                            | Routes a named material preset to `"native" \| "shader" \| "css" \| "solid"` honoring optics & explicit `backend`. `"auto"` tries native, then CSS, then WGSL, then solid.                                                                                                                                                       |
| `resolvePlatformBackdrop`  | `(os, spec, host, slot?, system?) => PlatformBackdropSpec`                            | Computes platform blur-path backdrop props (`ios.backdropMaterial`, `macos.backdrop`, `windows.backdrop`). `system`, from a derived face, wins over slot and spec.                                                                                                                                                               |
| `resolveCssBackdropFilter` | `(spec, saturate, gain?, contrast?, cssBlur?) => string`                              | Returns exact CSS `blur(Npx) [brightness(G)] saturate(M%)` string.                                                                                                                                                                                                                                                               |
| `resolveCssMaterialStyle`  | `(os, spec, dark, intensity?, dense?) => CssMaterialStyle`                            | Generates calibrated CSS `backdropFilter`, directional `backgroundImage`, multi-layer OKLCH `boxShadow` / `rimShadow` / `outerShadow`, and Apple `maskImage` tint-stripper. `dense` (`0..1`, from `resolveGlassTransfer`) blends in the dual-layer blur of `glass`.                                                              |
| `MATERIAL_REGISTRY`        | `Record<MaterialPreset, MaterialSpec>`                                                | Canonical Native / WGSL / CSS parameter table of every named material.                                                                                                                                                                                                                                                           |
| `DERIVED_MATERIAL_RECIPES` | `Record<DerivedMaterial, DerivedMaterialRecipe>`                                      | What each derived material sets on top of `glass` at 50% intensity: the `spec` values, and an optional light and dark glass `face` (`transfer` for WGSL, `cssFill` for CSS, `system` for the system material it copies, `nativeTint` for native glass where there is none).                                                      |
| `isBaseMaterial`           | `(preset: Material) => preset is BaseMaterial`                                        | Whether a material is `glass` or `glass-clear`.                                                                                                                                                                                                                                                                                  |
| `DEFAULT_LAYER_MATERIAL`   | `Record<Layer, MaterialPreset>`                                                       | Default translucent material preset per stacking layer.                                                                                                                                                                                                                                                                          |
| `IOS_BLUR_FULL_RADIUS`     | `30`                                                                                  | Full-strength `UIBlurEffect` blur radius in points on iOS.                                                                                                                                                                                                                                                                       |

## Examples

```tsx
import { View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, Button, windowBackdrop, windowProps } from "xshell-ui";

applyPreferences({
  appearance: "dark",
  theme: "shellui",
  accent: {
    light: "oklch(0.5915 0.2202 269.602)",
    dark: "oklch(0.6938 0.1604 272.175)",
  },
  motion: "full",
  material: { intensity: "thick" },
});

export function Root() {
  return (
    <Window id="main" {...windowProps()}>
      {/* The page lets the window's backdrop through; without one it paints the background itself. */}
      <View class={windowBackdrop() === "none" ? "bg-background flex-1 p-4" : "bg-layer-base-bg flex-1 p-4"}>
        <Button variant="primary" label="Launch" />
      </View>
    </Window>
  );
}
```
