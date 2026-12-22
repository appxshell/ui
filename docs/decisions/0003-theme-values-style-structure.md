# 0003 Themes hold values, styles hold structure

2026-12-18. Superseded by [0009](0009-controls-replace-styles.md).

## Context

In shadcn-nsh each component has its own look function that checks the theme and concatenates classes, so the look is
tangled with component code, a user theme cannot reach the component level, and adding a theme touches every
component.

## Decision

Appearance is split in two. A theme gives token values (color, radius, type, size, motion, layers). A style is one of
a few structural switch tables ui ships (about 7 switches, such as `focus` and `selected-mark`); users can choose a
style but cannot write or import one, and themes cannot change switches. Each component has one look shared by every
style, reading tokens and switches. Only the terminal style has looks of its own. A theme can change a component
without changing style only through a fixed list of component overrides, each defaulting to a role token.

## Why

Adding a style or theme then changes no component code, the number of branches in a look can be counted, and a user
theme cannot give a component a shape that was never tested.

## Turned down

- Component tokens in the theme file: themes become per-component switchboards.
- One full set of look files per style: every new style rewrites every component.
