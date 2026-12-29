<!-- Generated from docs/reference/sheet.md by `bun run fix`. Do not edit by hand. -->

# Sheet

Edge-docked modal drawer wrapping `nsh/base` `Sheet` (`xshell-ui`).

## Usage

Present inspectors, forms, or mobile action drawers docked to `bottom`, `top`, `left`, or `right`, with safe-area insets, automatic hidden desktop title-bar clearance (macOS traffic lights / Windows caption buttons), swipe-to-close, and detents.

Search terms: drawer, bottom sheet, side panel, inspector, modal drawer.

## When not to use

| Need                                   | Use instead |
| -------------------------------------- | ----------- |
| Short centered confirmation or alert   | `Dialog`    |
| Small anchored details beside a button | `Popover`   |

## API

### `SheetProps`

| Name                                                   | Type                                                           | Default             | Description                                                                      |
| ------------------------------------------------------ | -------------------------------------------------------------- | ------------------- | -------------------------------------------------------------------------------- |
| `open`, `defaultOpen`                                  | `boolean \| null` / `boolean`                                  | —                   | Controlled or uncontrolled initial open state.                                   |
| `onOpenChange`                                         | `(event: { open: boolean; reason: OpenChangeReason }) => void` | —                   | Runs when opened or dismissed.                                                   |
| `side`                                                 | `"bottom" \| "top" \| "left" \| "right"`                       | `"bottom"`          | Edge the drawer docks to.                                                        |
| `title`, `description`                                 | `string`                                                       | —                   | Optional header level-2 heading and subtitle.                                    |
| `children`, `footer`                                   | `JSX.Element`                                                  | —                   | Scrollable body content and sticky footer slot.                                  |
| `grabber`                                              | `boolean`                                                      | `side === "bottom"` | Shows top drag handle on bottom sheets.                                          |
| `closeButton`                                          | `boolean`                                                      | `true`              | Shows accessible close button (works in both controlled and uncontrolled modes). |
| `detents`, `detent`, `defaultDetent`, `onDetentChange` | `BaseSheetProps`                                               | —                   | Snap heights for bottom sheets.                                                  |
| `closeOnEscape`, `closeOnBackdropPress`                | `boolean`                                                      | `true`              | Dismissal rules.                                                                 |
| `closeOnSwipe`                                         | `boolean`                                                      | `side === "bottom"` | Swipe-to-dismiss toggle.                                                         |
| `width`                                                | `number`                                                       | `360`               | Panel width in points for `left`/`right` side sheets.                            |
| `accessibilityLabel`, `class`, `style`, `testID`       | —                                                              | —                   | Accessibility and styling props.                                                 |
| `glass`                                                | `boolean \| "clear"`                                           | `false`             | Draws the sheet as glass.                                                        |

## Examples

```tsx
import { Button, Sheet, Text } from "xshell-ui";

<Sheet
  side="right"
  open={open()}
  onOpenChange={({ open: next }) => open.set(next)}
  title="Session inspector"
  footer={<Button variant="primary" label="Done" onPress={() => open.set(false)} />}
>
  <Text>Cipher: ChaCha20-Poly1305</Text>
</Sheet>;
```
