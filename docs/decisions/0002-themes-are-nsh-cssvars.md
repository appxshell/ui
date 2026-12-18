# 0002 Themes are NSH cssVars at runtime

2026-12-18. Accepted.

## Context

Themes must be switchable, buildable and importable by end users, like VS Code themes. Several formats exist: NSH's
cssVars, shadcn and tweakcn theme JSON, and W3C DTCG token files.

## Decision

At runtime a theme is NSH cssVars, applied with `setTheme`. A theme file is one `.theme.json` with a `cssVars` section
(a valid NSH theme as it stands) and a `ui` section for what cssVars cannot hold: metadata, inheritance, modes,
shadows, motion curves and springs, material choices. shadcn, tweakcn and DTCG files are converted on import and saved
in ui's own format; only that format is exported.

## Why

Components and apps' own views then read the same variables with no runtime of our own, and shadcn and tweakcn themes
paste in directly. Conversion happens once, where it can be checked.

## Turned down

- DTCG as the theme file format: NSH reads cssVars, so every theme switch would need a conversion at runtime.
