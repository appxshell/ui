# Tooltip

Wraps `nsh/base` `Tooltip` on the `float` layer with `TooltipTrigger` convenience wrapper.

## Parts

- `bubble`: floating hint container with popover surface, hairline border and platform chrome.
- `label`: short explanation text.
- `shortcut`: the keys in `nsh/keymap` notation, shown as a Kbd.

## Acceptance

1. Controlled `open` renders its hint text and optional shortcut without stealing focus.
2. Disabled tooltip stays hidden even when `open` is requested.
3. Custom content made from a signal follows it while shown.
