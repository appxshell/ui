<!-- Generated from docs/reference/sheet.md by `bun run fix`. Do not edit by hand. -->

# Sheet

Edge-docked modal drawer wrapping `nsh/base` `Sheet` (`xshell-ui`).

## Usage

Open a task or details at the edge of the window: an inspector at the side, actions at the bottom of a phone. It clears the safe area and a hidden title bar by itself, and a bottom sheet can rest at several heights (`detents`).

- Always offer a way out besides the swipe: keep the close button, or put one in `footer`.
- **With unsaved work,** set `closeOnEscape`, `closeOnBackdropPress` and `closeOnSwipe` to `false` while there is any, and ask in an `AlertDialog` from `onCancel`.
- **A long body scrolls in a `Scroll class="flex-1"` of your own.** With a text field in it, set its `keyboardShouldPersistTaps="handled"`, so that the first press on a button works while the keyboard is up.
- **On Windows a `WebView` covers a sheet or a dialog,** as it is a window of its own. Hide it while one is open.

Search terms: drawer, bottom sheet, side panel, inspector, modal drawer.

## When not to use

| Need                                     | Use instead   |
| ---------------------------------------- | ------------- |
| A question before an action              | `AlertDialog` |
| A short task in the middle of the window | `Dialog`      |
| Small anchored details beside a button   | `Popover`     |

## API

### `SheetProps`

| Name                                                   | Type                                                           | Default             | Description                                                                                               |
| ------------------------------------------------------ | -------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------- |
| `open`, `defaultOpen`                                  | `boolean \| null` / `boolean`                                  | —                   | Controlled or uncontrolled initial open state.                                                            |
| `onOpenChange`                                         | `(event: { open: boolean; reason: OpenChangeReason }) => void` | —                   | Runs when opened or dismissed.                                                                            |
| `onCancel`                                             | `() => void`                                                   | —                   | Runs when the user tries to leave by Escape, a press outside or a swipe, also when `closeOn*` refuses it. |
| `side`                                                 | `"bottom" \| "top" \| "left" \| "right"`                       | `"bottom"`          | Edge the drawer docks to.                                                                                 |
| `title`, `description`                                 | `string`                                                       | —                   | Optional header level-2 heading and subtitle.                                                             |
| `children`, `footer`                                   | `JSX.Element`                                                  | —                   | Body and footer. The body does not scroll by itself.                                                      |
| `grabber`                                              | `boolean`                                                      | `side === "bottom"` | Shows top drag handle on bottom sheets.                                                                   |
| `closeButton`                                          | `boolean`                                                      | `true`              | Shows accessible close button (works in both controlled and uncontrolled modes).                          |
| `detents`, `detent`, `defaultDetent`, `onDetentChange` | `BaseSheetProps`                                               | —                   | Snap heights for bottom sheets.                                                                           |
| `closeOnEscape`, `closeOnBackdropPress`                | `boolean`                                                      | `true`              | Dismissal rules.                                                                                          |
| `closeOnSwipe`                                         | `boolean`                                                      | `side === "bottom"` | Swipe-to-dismiss toggle.                                                                                  |
| `width`                                                | `number`                                                       | `360`               | Panel width in points for `left`/`right` side sheets.                                                     |
| `accessibilityLabel`, `class`, `style`, `testID`       | —                                                              | —                   | Accessibility and styling props.                                                                          |
| `glass`                                                | `boolean \| "clear"`                                           | `false`             | Draws the sheet as glass.                                                                                 |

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
