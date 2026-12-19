# 0006 A brand theme built on Ink is the Linux and Web default

2026-12-18. Accepted.

## Context

Platform themes give each platform a native look, and Ink, adapted from shadcn neutral, filled the places with no
platform look: Linux and the Web. That left App X Shell without a look of its own inside its apps, while its brand
(black, white and gray for the parent brand, one solid color per shell) appeared only in icons and on the websites.

## Decision

ui ships a brand theme, named Shell UI (theme id `app.xshell.theme.shellui`, named on 2026-12-18): a built-in theme
that extends Ink and carries App X Shell's design language, with the brand rules in `brand/` of appxshell/xshell.app
as the one source for brand values. It is the default on Linux, the Web and the terminal, and a choice on every other
platform. Platform themes stay the default on macOS, iOS, Windows and Android.

Under Shell UI each shell's product color is the accent, it pairs with the `ink` style, and its radii and
spacing come from the brand tokens. Ink becomes only the base it builds on and is not offered to users. It is built in
M0 in place of a plain Ink theme. Its material is ui's one glass on every platform, decision 0008, in place of the
system material with solid on Linux.

## Why

Users and apps get one look that is recognisably App X Shell's on every platform, and the platforms with no native
look get that look rather than a generic neutral. Building on Ink keeps one neutral base for user themes and default
values.

## Turned down

- No App X Shell theme at all, leaving theming to the components: App X Shell apps would have no shared look.
- Making Shell UI the default everywhere: would break native feel by default on platforms that have one.
- Keeping Ink as a theme users can choose: one more built-in theme to test for little gain.
