<!-- Generated from docs/reference/toast.md by `bun run fix`. Do not edit by hand. -->

# Toast

Transient notification cards (`Toast`, `ToastViewport`, imperative `toast` controller) wrapping `nsh/base` `Toast` and `ToastStack` (`xshell-ui`).

## Usage

Say what happened, without interrupting: something was saved, sent or removed. Mount one `<ToastViewport />` near the window root, then call `toast.show`, `toast.info`, `toast.success`, `toast.warning` or `toast.error`.

- **Offer Undo in `action`** instead of asking before something that can be undone.
- **Nothing the user must act on:** a toast goes by itself, and pauses only while the pointer is on the stack. `duration: 0` keeps one until it is dismissed.
- **Show the same `id` again to update a toast,** from "Uploading…" to "Uploaded".
- A swipe toward the nearest edge dismisses it, or Escape while the stack is shown.

Search terms: snackbar, notification, alert toast, banner.

## When not to use

| Need                            | Use instead   |
| ------------------------------- | ------------- |
| A question before an action     | `AlertDialog` |
| An error in what the user typed | `FieldError`  |

## API

### Imperative `toast` controller

| Name                                                          | Signature                                                               | Description                                                                                                                             |
| ------------------------------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `toast.show`                                                  | `(options: ToastOptions) => string`                                     | Pushes a notification (`{ id?, title, description?, tone?, duration?, action? }`; default `duration: 4000`, `0` stays until dismissed). |
| `toast.info`, `toast.success`, `toast.warning`, `toast.error` | `(title: string, description?: string, action?: ToastAction) => string` | Tone shorthands (`action: { label, onPress }`).                                                                                         |
| `toast.dismiss`                                               | `(id: string) => void`                                                  | Dismisses one toast by id.                                                                                                              |
| `toast.dismissAll`                                            | `() => void`                                                            | Clears all visible toasts.                                                                                                              |

### `ToastViewportProps`

| Name                       | Type                           | Default         | Description                                                                               |
| -------------------------- | ------------------------------ | --------------- | ----------------------------------------------------------------------------------------- |
| `placement`                | `ToastStackProps["placement"]` | `"bottomRight"` | Safe-area edge/corner anchor (top anchors automatically clear hidden desktop title bars). |
| `limit`                    | `number`                       | `3`             | Maximum simultaneous visible toasts.                                                      |
| `maxWidth`                 | `number`                       | `340`           | Maximum stack width in points.                                                            |
| `glass`                    | `boolean \| "clear"`           | `false`         | Draws every toast as glass.                                                               |
| `class`, `style`, `testID` | —                              | —               | Styling and test hooks.                                                                   |

### `ToastProps`

| Name                                                        | Type                                                             | Default     | Description                                                                           |
| ----------------------------------------------------------- | ---------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------- |
| `title`                                                     | `string`                                                         | required    | Notification title.                                                                   |
| `description`                                               | `string`                                                         | —           | Optional secondary copy.                                                              |
| `tone`                                                      | `"neutral" \| "info" \| "success" \| "warning" \| "destructive"` | `"neutral"` | Semantic icon color and alert/status role.                                            |
| `action`                                                    | `{ label: string; onPress: () => void }`                         | —           | Optional inline action button.                                                        |
| `transitionStatus`, `onDismiss`, `class`, `style`, `testID` | —                                                                | —           | Lifecycle and styling props.                                                          |
| `swipeDirection`                                            | `"left" \| "right" \| "up" \| "down" \| null`                    | `"right"`   | The direction a swipe dismisses it in. A `ToastViewport` sets it to its nearest edge. |
| `glass`                                                     | `boolean \| "clear"`                                             | `false`     | Draws the toast as glass.                                                             |

## Examples

```tsx
import { Button, toast, ToastViewport } from "xshell-ui";

<Button label="Sync" onPress={() => toast.success("Synced", "All 4 peer keys verified.")} />
<ToastViewport placement="bottomRight" />
```
