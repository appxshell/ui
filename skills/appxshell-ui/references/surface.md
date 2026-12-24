<!-- Generated from docs/reference/surface.md by `bun run fix`. Do not edit by hand. -->

# Surface

Stacking-layer container atom (`Surface`) and edge-fading progressive blur (`ProgressiveBlur`) wrapping NSH `View` or `<Shader>` (`xshell-ui`).

## Usage

- **`Surface`**: Declare one of the five stacking planes (`base`, `content`, `chrome`, `modal`, `float`) or a recessed well (`variant="inset"`). Accepts a single unified `material?: MaterialProp` (`boolean | Material | MaterialOptions`) mapping 7 named optical materials — 4 Liquid Glass presets (`glass-clear`, `glass`, `mist`, `frosted`) and 3 specialty materials (`acrylic`, `smoked`, `mica`) — with `clarity`, `intensity`, `tint`, `backend`, and fine-grained optical overrides across Native (`glassEffect` + `glassTintColor`, semantic `NSVisualEffectMaterial` / `UIBlurEffectStyle` / Windows popup blur), WGSL Uber-Shader, pure CSS `backdropFilter` (with isolated rounded OKLCH `maskImage` on Apple platforms), or solid fill. Automatically follows global `Preferences.material` defaults and degrades nested surfaces inside translucent containers to solid.
- **`ProgressiveBlur`**: Smoothly ramps blur along one edge (`top`, `bottom`, `left`, `right`) using NSH's 5 doubling-radius `backdropFilter` + OKLCH `maskImage` bands (or delegates to native iOS 26 `ios.scrollEdgeElement` when bound to a `scrollView` ref), with an automatic OKLCH theme scrim fallback on non-blur hosts (Linux / GPUI / Increase Contrast).

By default (`interactive={false}`), `Surface` renders pure static material with zero motion. Reserve `interactive={true}` exclusively for pressable glass controls or floating capsules — never enable it on static cards, toolbars, dialogs, or popovers.

Search terms: card, panel, glass, glass-clear, liquid, acrylic, frosted, mica, hud, chrome, well, inset, container, layer, material, progressive blur, edge fade.

## When not to use

| Need                                                                                   | Use instead                                                                                       |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Built-in overlays (`Dialog`, `Sheet`, `Popover`, `Menu`, `Tooltip`, `Toast`, `Select`) | They resolve their own `modal`/`float` material internally; never wrap them in an extra `Surface` |
| Translucent buttons (`Button`, `IconButton`)                                           | Pass `material` directly on `<Button>` / `<IconButton>` instead of wrapping them in `<Surface>`   |

## API

### `SurfaceProps` (discriminated union)

| Name                                                                                        | Type                                                    | Default       | Description                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `layer`                                                                                     | `"base" \| "content" \| "chrome" \| "modal" \| "float"` | `"content"`   | Stacking plane determining background, border, shadow, and default material.                                                                                                                                                                                                                                                                     |
| `variant`                                                                                   | `"default" \| "inset"`                                  | `"default"`   | `"inset"` draws a recessed solid `bg-muted` well (`material`, `interactive`, `popup` are disallowed at type level).                                                                                                                                                                                                                              |
| `radius`                                                                                    | `"none" \| "control" \| "container" \| "modal"`         | layer default | Corner radius preset (`none` for `base`/`chrome`, `container` for `content`/`float`/`inset`, `modal` for `modal`).                                                                                                                                                                                                                               |
| `bordered`                                                                                  | `boolean`                                               | layer default | Draws layer border or `glass-rim` (`true` for `content`, `modal`, `float`, `inset`; `false` for `base`, `chrome`).                                                                                                                                                                                                                               |
| `elevation`                                                                                 | `boolean`                                               | `true`        | Includes layer drop shadow on `modal`/`float`; pass `false` to omit. WGSL materials on iOS never cast it, so scrolling stays smooth.                                                                                                                                                                                                             |
| `material`                                                                                  | `boolean \| Material \| MaterialOptions`                | layer default | Unified optical material prop (`false` / `"none"` forces opaque solid; `true` enables default glass; string selects one of the 7 presets; object sets `kind`, `clarity`, `intensity`, `tint`, `backend`, and optical overrides `blur`/`saturate`/`tintScale`/`bevel`/`refract`/`dispersion`/`rimShine`/`noise`/`dim`; `variant="default"` only). |
| `interactive`                                                                               | `boolean`                                               | `false`       | Enables press-reactive liquid swell (`1.03×`) + luminous highlight across Native (iOS 26+, macOS 27+, Android 13+), WGSL, and CSS (honors `Preferences.motion` / Reduce Motion); absorbs touches on iOS/macOS so keep `false` for static panels or scrollable headers (`variant="default"` only).                                                |
| `popup`                                                                                     | `boolean`                                               | `false`       | Set `true` inside a separate popup window for macOS `behindWindow + active` and Windows popup blur (`variant="default"` only).                                                                                                                                                                                                                   |
| `dragValue`, `dragPreview`, `canDrop`, `onDragEnter`, `onDragOver`, `onDragLeave`, `onDrop` | `ViewProps`                                             | —             | In-app drag-and-drop source and drop destination hooks (`data-dragging:` dims to 40%, `data-drag-over:` highlights border).                                                                                                                                                                                                                      |
| `onFileDragEnter`, `onFileDragLeave`, `onFileDrop`                                          | `ViewProps`                                             | —             | External OS file / link drag-and-drop handlers.                                                                                                                                                                                                                                                                                                  |
| `class`, `style`, `children`, `accessibilityLabel`, `testID`                                | —                                                       | —             | Layout, content, and accessibility props.                                                                                                                                                                                                                                                                                                        |

### `ProgressiveBlurProps`

| Name                                                         | Type                                     | Default | Description                                                                                                                             |
| ------------------------------------------------------------ | ---------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `edge`                                                       | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | Edge carrying the strongest blur (`"top"` fades downward; `"bottom"` fades upward).                                                     |
| `radius`                                                     | `number`                                 | `20`    | Maximum blur radius in points at the opaque edge (split across 5 doubling bands).                                                       |
| `scrollView`                                                 | `ViewRef`                                | —       | Optional scroll view ref for native iOS 26+ scroll-edge fusion (`ios.scrollEdgeElement`) when `edge` is `"top"` or `"bottom"`.          |
| `scrim`                                                      | `boolean`                                | `true`  | Adds a subtle theme-tinted OKLCH gradient alongside the blur (and an opaque-edge scrim fallback where `backdropFilter` is unsupported). |
| `class`, `style`, `children`, `accessibilityLabel`, `testID` | —                                        | —       | Layout, foreground content, and accessibility props (`pointerEvents: "none"` automatically when `children` is omitted).                 |

## Examples

```tsx
import { ProgressiveBlur, Surface, Text } from "xshell-ui";

<Surface layer="base" class="p-4">
  <Surface layer="content" class="p-4">
    <Text role="title">Card content</Text>
    <Surface variant="inset" class="mt-3 p-3">
      <Text role="detail" tone="muted">
        Recessed well
      </Text>
    </Surface>
  </Surface>
  <Surface layer="float" material="glass-clear" radius="modal" class="mt-3 p-3">
    <Text role="label">Clear Liquid Glass</Text>
  </Surface>
  <Surface layer="float" material={{ kind: "acrylic", backend: "shader", blur: 22 }} radius="modal" class="mt-3 p-3">
    <Text role="label">Custom Acrylic overlay</Text>
  </Surface>
  <ProgressiveBlur edge="bottom" radius={20} class="mt-3 p-3">
    <Text role="caption">Soft edge caption</Text>
  </ProgressiveBlur>
</Surface>;
```
