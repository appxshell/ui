# Surface

The spec summary for Surface, as growth rule 3 asks. The design spec's rows are in
[components.md](../../../docs/design/components.md) ("Atoms v0") and
[shell-ui.md](../../../docs/design/shell-ui.md) ("Optical Glass specification").

## Wraps

NSH primitive `View`, or NSH `<Shader>` when the active layer resolves to ui's cross-platform optical glass shader
(decision 0008). Surface is the one atom that reads layer tokens and resolves material paths.

## Parts

| Part        | What it is                                                              |
| ----------- | ----------------------------------------------------------------------- |
| `container` | The layer box: background or glass backdrop, border/rim, radius, shadow |

## Props

| Prop                 | Type                                                    | Default                                                                                                                      |
| -------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `layer`              | `"base" \| "content" \| "chrome" \| "modal" \| "float"` | `"content"`                                                                                                                  |
| `variant`            | `"default" \| "inset"`                                  | `"default"` (`"inset"` draws a recessed `bg-muted` well within the content plane)                                            |
| `radius`             | `"none" \| "control" \| "container" \| "modal"`         | `"none"` for base/chrome, `"container"` for content/float/inset, `"modal"` for modal                                         |
| `bordered`           | `boolean`                                               | `true` for content, modal, float, inset; `false` for base, chrome                                                            |
| `solid`              | `boolean`                                               | `false`                                                                                                                      |
| `elevation`          | `boolean`                                               | `true` (set `false` to omit layer drop shadow on `modal` / `float`)                                                          |
| `glass`              | `"clear" \| "regular" \| "frosted" \| "bar"`            | Layer default (`chrome` → `bar`, `modal` → `frosted`, `float` → `regular`); disallowed on `variant="inset"`                  |
| `interactive`        | `boolean`                                               | `false` (press response on iOS 26 / macOS 27 / Android 13+; disallowed on `variant="inset"`)                                 |
| `popup`              | `boolean`                                               | `false` (use `true` inside a separate popup window for macOS `behindWindow` & Windows blur; disallowed on `variant="inset"`) |
| `class` / `style`    | `string` / `StyleProp<ViewStyle>`                       | none                                                                                                                         |
| `children`           | `JSX.Element`                                           | none                                                                                                                         |
| `accessibilityLabel` | `string`                                                | none                                                                                                                         |
| `testID`             | `string`                                                | none                                                                                                                         |

## Ownership & Looks

- **Layer lock:** `Layer` is fixed to the 5 stacking planes (`base`, `content`, `chrome`, `modal`, `float`). Recessed
  wells use `variant="inset"` rather than adding a 6th layer.
- **Built-in overlays vs app regions:** All 6 built-in overlays (`Dialog`, `Sheet`, `Popover`, `Menu`, `Tooltip`,
  `Toast`, plus `Select` popup) resolve their own `modal` / `float` material through the same `resolveSurface()` engine
  and provide `InsideTranslucent`. Apps use `<Surface>` for layout regions (root canvas, cards, inset wells, bars,
  custom floating cards) and never wrap overlays or interactive atoms in extra `<Surface>` layers.
- Solid layers take `layer-<layer>-bg` and `layer-<layer>-border` with `stroke-control` (or `stroke-hairline` on
  `chrome`).
- Only `modal` and `float` carry a box-shadow from `ui.layers.<layer>.shadow` (unless `elevation={false}`).
- Clarity parameters (`GLASS_CLARITIES` & `IOS_BLUR_FULL_RADIUS = 30`) live in the theme layer and can be overridden
  per theme via `ui.controls.glassClarities`.
- When the theme requests `glass` (Shell UI's `chrome`, `modal`, `float`), Surface follows `glassPath()`: native
  `glassEffect` (never paired with `macos.backdrop`), ui's optical glass WGSL `<Shader>` over `sample_backdrop` (in-window
  views only), `backdropFilter` blur (fixed `blur(30px)` + `ios.backdropMaterial` on iOS; semantic `NSVisualEffectMaterial`
  with `withinWindow` vs `behindWindow + active` for popups on macOS; `blur` on Windows popups only), or solid.
- A Surface nested inside an active translucent Surface or overlay automatically degrades to solid ("material is drawn
  once").
- Under high contrast, glass layers draw solid.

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
