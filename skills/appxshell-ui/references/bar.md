<!-- Generated from docs/reference/bar.md by `bun run fix`. Do not edit by hand. -->

# Bar

Window chrome on the chrome layer (`Bar`), and the edge-fading blur that content scrolls under (`ProgressiveBlur`)
(`xshell-ui`).

## Usage

- **`Bar`** holds navigation and tools: top bars, sidebars, bottom bars and floating toolbars. The theme picks its
  material (`mist` under Shell UI in light appearance and `pearl` in dark, `mist` under Apple, solid under WinUI and Material), so `Bar` has no `material` prop. It draws
  solid inside another translucent component, under high contrast, and with `Preferences.material.enabled: false`.
- **`ProgressiveBlur`** ramps blur along one edge, in place of a bar with a hard edge. Bound to a `scrollView` ref it
  uses iOS 26's own scroll-edge effect, and it falls back to a theme-tinted scrim where the host cannot blur.

Search terms: bar, toolbar, top bar, header, sidebar, bottom bar, dock, chrome, glass, progressive blur, edge fade.

## When not to use

| Need                                | Use instead                                              |
| ----------------------------------- | -------------------------------------------------------- |
| Grouping page content               | `Card`                                                   |
| Popups, menus and dialogs           | `Popover`, `Menu`, `Dialog` or `Sheet`, never in a `Bar` |
| One translucent button over content | `Button` or `IconButton` with `material`                 |
| Switching between views             | `Tabs` or `SegmentedControl`, placed in a `Bar`          |

## API

### `BarProps`

| Name                                                         | Type                                                   | Default | Description                                                                                                                                                                                         |
| ------------------------------------------------------------ | ------------------------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `placement`                                                  | `"top" \| "bottom" \| "left" \| "right" \| "floating"` | `"top"` | The window edge the bar is docked to, which puts the divider on its content side; `"floating"` is a rounded bar with a full edge line. It sets the look only: position the bar with layout classes. |
| `bordered`                                                   | `boolean`                                              | `true`  | Draws the edge line of a solid bar. A translucent bar shows its material's own rim instead.                                                                                                         |
| `class`, `style`, `children`, `accessibilityLabel`, `testID` | —                                                      | —       | Layout, content and accessibility props.                                                                                                                                                            |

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
import { Bar, Icon, IconButton, ProgressiveBlur, Text } from "xshell-ui";

<Bar class="flex-row items-center justify-between px-3 py-2">
  <Text role="title">Sessions</Text>
  <IconButton accessibilityLabel="Search" icon={<Icon name="search" />} />
</Bar>;

<Bar placement="left" class="w-60 p-3">
  <Text role="label">Hosts</Text>
</Bar>;

<ProgressiveBlur edge="bottom" class="absolute inset-x-0 bottom-0 h-20" />;
```
