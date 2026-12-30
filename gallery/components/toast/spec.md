# Toast

Wraps `nsh/base` `Toast`, `ToastStack` and `ToastManager` inside an `Overlay`, paired with the imperative `toast` controller.

## Parts

- `viewport`, `stack`: safe-area anchored toast stack.
- `card`, `icon`, `content`, `title`, `description`, `actions`: semantic notification card.
- `starting`, `ending`, `swiping`: enter/exit/swipe motion states.

## Acceptance

1. Calling `toast.success` / `toast.error` renders the toast title, description and optional action button.
2. Pressing the action button runs its callback and dismisses the toast.
3. Calling `toast.dismissAll()` clears visible toasts.
4. A swipe toward the nearest edge of the window dismisses a toast.
