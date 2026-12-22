<!-- Generated from docs/reference/surface.md by `bun run fix`. Do not edit by hand. -->

# Surface

Stacking-layer container atom wrapping NSH `View` or `<Shader>` (`xshell-ui`).

## Usage

Declare one of the five stacking planes (`base`, `content`, `chrome`, `modal`, `float`) or a recessed well (`variant="inset"`). Automatically resolves native liquid glass, WGSL optical glass, platform backdrop blur, or solid fill, and degrades nested surfaces inside translucent containers to solid.

Search terms: card, panel, glass, frosted, well, inset, container, layer.

## When not to use

| Need                                                                                   | Use instead                                                                                       |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Built-in overlays (`Dialog`, `Sheet`, `Popover`, `Menu`, `Tooltip`, `Toast`, `Select`) | They resolve their own `modal`/`float` material internally; never wrap them in an extra `Surface` |
| Interactive atoms (`Button`, `TextField`, `ListRow`, …)                                | Place them directly on a `Surface` without wrapping each control                                  |

## API

### `SurfaceProps` (discriminated union)

| Name                                                         | Type                                                    | Default       | Description                                                                                                                    |
| ------------------------------------------------------------ | ------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `layer`                                                      | `"base" \| "content" \| "chrome" \| "modal" \| "float"` | `"content"`   | Stacking plane determining background, border, shadow, and material.                                                           |
| `variant`                                                    | `"default" \| "inset"`                                  | `"default"`   | `"inset"` draws a recessed solid `bg-muted` well (`glass`, `interactive`, `popup` are disallowed at the type level).           |
| `radius`                                                     | `"none" \| "control" \| "container" \| "modal"`         | layer default | Corner radius preset (`none` for `base`/`chrome`, `container` for `content`/`float`/`inset`, `modal` for `modal`).             |
| `bordered`                                                   | `boolean`                                               | layer default | Draws layer border or `glass-rim` (`true` for `content`, `modal`, `float`, `inset`; `false` for `base`, `chrome`).             |
| `solid`                                                      | `boolean`                                               | `false`       | Forces opaque fill even on glass/system layers.                                                                                |
| `elevation`                                                  | `boolean`                                               | `true`        | Includes layer drop shadow on `modal`/`float`; pass `false` to omit.                                                           |
| `glass`                                                      | `"clear" \| "regular" \| "frosted" \| "bar"`            | layer default | Clarity tier when rendering glass (`variant="default"` only).                                                                  |
| `interactive`                                                | `boolean`                                               | `false`       | Press-reactive liquid glass on iOS 26 / macOS 27 / Android 13+ (`variant="default"` only).                                     |
| `popup`                                                      | `boolean`                                               | `false`       | Set `true` inside a separate popup window for macOS `behindWindow + active` and Windows popup blur (`variant="default"` only). |
| `class`, `style`, `children`, `accessibilityLabel`, `testID` | —                                                       | —             | Layout, content, and accessibility props.                                                                                      |

## Examples

```tsx
import { Surface, Text } from "xshell-ui";

<Surface layer="base" class="p-4">
  <Surface layer="content" class="p-4">
    <Text role="title">Card content</Text>
    <Surface variant="inset" class="mt-3 p-3">
      <Text role="detail" tone="muted">
        Recessed well
      </Text>
    </Surface>
  </Surface>
</Surface>;
```
