<!-- Generated from docs/reference/toast.md by `bun run fix`. Do not edit by hand. -->

# Toast

Transient notification cards (`Toast`, `ToastViewport`, imperative `toast` controller) wrapping `nsh/base` `Toast` and `ToastStack` (`xshell-ui`).

## Usage

Mount one `<ToastViewport />` near the window root and push non-blocking status notifications via `toast.show`, `toast.info`, `toast.success`, `toast.warning`, or `toast.error`. Status semantics are conveyed by the leading semantic icon on a clean neutral floating surface. Auto-dismiss pauses while the pointer is over the stack and resumes when the pointer leaves or the stack unmounts.

Search terms: snackbar, notification, alert toast, banner.

## When not to use

| Need                                          | Use instead                     |
| --------------------------------------------- | ------------------------------- |
| Blocking confirmation requiring user decision | `Dialog` (`role="alertdialog"`) |
| Inline form validation feedback               | `Field` (`error`)               |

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

| Name                                                        | Type                                                             | Default     | Description                                |
| ----------------------------------------------------------- | ---------------------------------------------------------------- | ----------- | ------------------------------------------ |
| `title`                                                     | `string`                                                         | required    | Notification title.                        |
| `description`                                               | `string`                                                         | —           | Optional secondary copy.                   |
| `tone`                                                      | `"neutral" \| "info" \| "success" \| "warning" \| "destructive"` | `"neutral"` | Semantic icon color and alert/status role. |
| `action`                                                    | `{ label: string; onPress: () => void }`                         | —           | Optional inline action button.             |
| `transitionStatus`, `onDismiss`, `class`, `style`, `testID` | —                                                                | —           | Lifecycle and styling props.               |
| `glass`                                                     | `boolean \| "clear"`                                             | `false`     | Draws the toast as glass.                  |

## Examples

```tsx
import { Button, toast, ToastViewport } from "xshell-ui";

<Button label="Sync" onPress={() => toast.success("Synced", "All 4 peer keys verified.")} />
<ToastViewport placement="bottomRight" />
```
