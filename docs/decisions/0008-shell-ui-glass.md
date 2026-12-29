# 0008 Shell UI carries one glass to every platform

2026-12-19. Superseded by [0010](0010-unified-material-registry.md), then by [0020](0020-layers-and-glass.md).

## Context

Shell UI asked for the platform's system material on bars, modals and overlays, which left it solid on Linux, about 96%
opaque on Windows and a plain blur on the Web: one brand theme looked different on every platform. NSH 0.10.1 draws
`glassEffect` on iOS 26, macOS 26 and Android 13 and later, the Android one a material of NSH's own (a runtime shader
over the blurred backdrop, `crates/nsh-core/src/effects.rs`) with the same look. Elsewhere NSH falls back to
`backdropFilter`, which Linux does not draw. But NSH's `<Shader>` can read what is behind a view (`sample_backdrop`) on
iOS, Android, macOS, Windows, Linux and the Web (`website/elements/shader.md`).

## Decision

A layer may ask for `glass`, ui's one glass, beside `none` and `system`. Shell UI's `chrome`, `modal` and `float` layers
use it. Glass is drawn by the first way that works: NSH's `glassEffect`; otherwise ui's glass shader over
`sample_backdrop`; otherwise a `backdropFilter` blur where the platform draws one; otherwise solid. Both glasses take one
token, `glass-tint`, so they carry the same color. Text on glass reaches 4.5:1 over the background and over the
foreground; the tint is thickened just enough when it falls short. High contrast draws glass solid. Platform themes keep
`system` and follow the system.

## Why

The brand theme should look like one product on every platform, and NSH now gives the pieces: native glass on the
systems that have it, a shader that reads the backdrop everywhere else. The system's own glass is kept where it exists
because the shader's backdrop picture leaves out video, web views and other glass, and the system's is cheaper.

## Turned down

- ui's shader on every platform, the system's glass nowhere: the same pixels everywhere, but heavier, and blind to
  video and web views behind it on Apple systems.
- Keeping the system material with solid on Linux: the user asked for one look.
- A blur alone where there is no native glass: no refracting edge or rim, so not the same material.

## Still to check

- The glass shader itself lands with the first `chrome`, `modal` or `float` component, with screenshots against the
  native glass on each platform.
- Whether `glassTintColor` on native glass composes like the shader's tint layer, which the legibility check assumes.
- How a popover or dialog in a window of its own reads its backdrop on Linux and Android.
