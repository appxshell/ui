# Link

Wraps `nsh/base` `Link` with `default` and `muted` tones, animated underline and optional external arrow.

## Parts

`container`, `label`, `underline`, `hoverline`, `icon`.

## Acceptance

1. Reported as a link named by its label.
2. Pressing invokes `onPress`.
3. Disabled link refuses presses.
4. A custom `icon` made from a signal follows it.
