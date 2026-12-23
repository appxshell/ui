# Surface

The spec summary for Surface, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0") and
[shell-ui.md](../../../docs/design/shell-ui.md) ("Optical Glass specification") and decision
[0010](../../../docs/decisions/0010-unified-material-registry.md).

## Wraps

NSH primitive `View`, or NSH `<Shader>` when the active material resolves to ui's unified cross-platform WGSL
Uber-Shader (`SURFACE_MATERIAL_WGSL`). Surface is the one atom that reads layer tokens and resolves material backends.

## Parts

| Part        | What it is                                                              |
| ----------- | ----------------------------------------------------------------------- |
| `container` | The layer box: background or glass backdrop, border/rim, radius, shadow |

## Props

| Prop                 | Type                                                    | Default                                                                                                                                                                             |
| -------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `layer`              | `"base" \| "content" \| "chrome" \| "modal" \| "float"` | `"content"`                                                                                                                                                                         |
| `variant`            | `"default" \| "inset"`                                  | `"default"` (`"inset"` draws a recessed `bg-muted` well within the content plane)                                                                                                   |
| `radius`             | `"none" \| "control" \| "container" \| "modal"`         | `"none"` for base/chrome, `"container"` for content/float/inset, `"modal"` for modal                                                                                                |
| `bordered`           | `boolean`                                               | `true` for content, modal, float, inset; `false` for base, chrome                                                                                                                   |
| `elevation`          | `boolean`                                               | `true` (set `false` to omit layer drop shadow on `modal` / `float`)                                                                                                                 |
| `material`           | `boolean \| Material \| MaterialOptions`                | Theme layer default (`false` / `"none"` forces opaque solid; object sets `kind`, `clarity`, `intensity`, `tint`, `backend`, and optical overrides; disallowed on `variant="inset"`) |
| `interactive`        | `boolean`                                               | `false` (press-reactive `1.03×` liquid swell + luminous highlight across Native, WGSL, and CSS; keep `false` on static panels; disallowed on `variant="inset"`)                     |
| `popup`              | `boolean`                                               | `false` (use `true` inside a separate popup window for macOS `behindWindow` & Windows blur; disallowed on `variant="inset"`)                                                        |
| `class` / `style`    | `string` / `StyleProp<ViewStyle>`                       | none                                                                                                                                                                                |
| `children`           | `JSX.Element`                                           | none                                                                                                                                                                                |
| `accessibilityLabel` | `string`                                                | none                                                                                                                                                                                |
| `testID`             | `string`                                                | none                                                                                                                                                                                |

## Ownership & Looks

- **Layer lock:** `Layer` is fixed to the 5 stacking planes (`base`, `content`, `chrome`, `modal`, `float`). Recessed
  wells use `variant="inset"` rather than adding a 6th layer.
- **Built-in overlays vs app regions:** All 6 built-in overlays (`Dialog`, `Sheet`, `Popover`, `Menu`, `Tooltip`,
  `Toast`, plus `Select` popup) resolve their own `modal` / `float` material through the same `resolveSurface()` engine
  and provide `InsideTranslucent`. Apps use `<Surface>` for layout regions and never wrap overlays or interactive atoms.
- Solid layers take `layer-<layer>-bg` and `layer-<layer>-border` with `stroke-control` (or `stroke-hairline` on
  `chrome`).
- Only `modal` and `float` carry a box-shadow from `ui.layers.<layer>.shadow` (unless `elevation={false}`).
- All 7 named material presets (`MATERIAL_REGISTRY` & `IOS_BLUR_FULL_RADIUS = 30`) live in `theme/material.ts` and can
  be tuned per theme via `ui.controls.materials` or globally via `applyPreferences({ material })`.
- `resolveMaterialPath()` routes each named preset cleanly across `native` (Liquid Glass `glassEffect` +
  `glassTintColor` for `glass-clear` / `glass` / `mist` / `frosted`; semantic `NSVisualEffectMaterial` / `UIBlurEffectStyle` /
  Windows popup blur for `acrylic`, `smoked`, `mica` and earlier OSes), `shader` (single WGSL Uber-Shader
  `SURFACE_MATERIAL_WGSL` with dual-zone normalized convex lens, 16/32/64-tap linear-light Vogel blur with 2× blue-noise
  IGN, spectral dispersion, Fluent grain/luminosity, and smoked dim), `css` (pure cross-platform `backdropFilter` +
  isolated rounded `maskImage` child on Apple platforms + directional sheen, never hijacked by `macos.backdrop`), or `solid`.
- `ProgressiveBlur` (co-exported from `surface`) implements NSH's 5-band doubling `backdropFilter` + OKLCH `maskImage`
  edge fade, delegating to iOS 26 `scrollEdgeElement` when bound to a `scrollView` ref and falling back to an OKLCH
  theme scrim where blur is unavailable.
- A Surface nested inside an active translucent Surface or overlay automatically degrades to solid ("material is drawn
  once").
- Under high contrast, `Preferences.material.enabled === false`, or terminals, translucent layers always draw solid.

## Acceptance

1. Renders its children inside the declared layer.
2. `base`, `content` and `modal` draw distinct backgrounds in dark appearance.
3. `content` draws a border and container radius (10 under Shell UI, 12 under Apple).
4. `modal` takes the modal radius (16 under Shell UI and Apple).
5. `class` padding applies container spacing.
6. A nested `Surface` inside a translucent `chrome` surface degrades to solid.
7. High contrast draws a `float` glass surface solid.
8. `variant="inset"` draws a recessed muted surface distinct from `content`.
9. `elevation={false}` omits the layer drop shadow on `modal` and `float`.
10. Explicit named `material`, `backend`, and optical overrides render predictably.
11. `ProgressiveBlur` renders its edge-fading bands and foreground content.
