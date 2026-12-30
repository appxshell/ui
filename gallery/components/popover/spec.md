# Popover

Wraps `nsh/base` `Popover` on the `float` layer with optional header (`title`, `description`) and platform chrome.

## Parts

- `popup`: anchored float surface in the theme's `float` layer and spring entrance.
- `header`, `title`, `description`: optional heading block.
- `body`: interactive popover content.

## Acceptance

1. Pressing the trigger opens the popover showing its title, description and body.
2. Pressing Escape closes the popover and restores focus.
3. `onOpen` can focus a field inside, also when the keyboard opened the popover.
4. Without room below, the popover goes above its trigger, and `onPosition` tells the app so.
