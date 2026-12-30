# Sheet

Wraps `nsh/base` `Sheet` on the `modal` layer for bottom swipeable drawers and side drawers with grabber and safe-area padding.

## Parts

- `backdrop`: dimmed scrim closing the sheet on press.
- `panel`: edge-docked surface rounded on its inward corners.
- `grabber`, `grabberBar`: top handle for bottom sheets.
- `header`, `title`, `description`, `body`, `footer`: structured drawer sections.

## Acceptance

1. Opening displays the sheet title, description, body and close control.
2. Pressing the close button dismisses the sheet.
3. With `closeOn*` off it stays, and `onCancel` reports the try to leave.
4. On a phone the last line of a bottom sheet ends above the home indicator, and above the keyboard while it is up (`phone-panels.test.tsx`).
