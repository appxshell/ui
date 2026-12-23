# 0010 Unified named material registry and WGSL Uber-Shader

2026-12-23. Accepted. Supersedes [0008](0008-shell-ui-glass.md).

## Context

Decision 0008 introduced `material: "none" | "system" | "glass"` on theme layers alongside a separate `GlassClarity`
enum (`clear | regular | frosted | bar`) on `<Surface>` and a single optical-refraction shader (`OPTICAL_GLASS_WGSL`)
with a hardcoded 16pt corner radius. That split left two problems:

1. Themes could not name distinct physical materials (such as WinUI Acrylic's grain + luminosity or macOS HUD's dimmed
   contrast) separately from Apple's refracting Liquid Glass, forcing every non-native backdrop through one liquid-lens
   shader.
2. Separate shaders per material risk GPU pipeline rebuild flashes when switching themes or materials, while exposing
   all 14 platform-specific macOS `NSVisualEffectMaterial` names would leak platform vocabulary into components.

## Decision

1. **Seven named cross-platform materials (`MaterialPreset`) + unified `material?: MaterialProp`**:
   - Liquid Glass presets (native `glassEffect` + `glassTintColor` on iOS/macOS 26+ & Android 13+): `glass-clear`,
     `glass`, `mist`, `frosted`.
   - Specialty optical materials: `acrylic`, `smoked`, `mica` (plus `"none"` for opaque solid).
   - Every material-capable component (`<Surface>`, `<Button>`, `<IconButton>`) exposes one unified `material?: MaterialProp`
     accepting `boolean | Material | MaterialOptions` (`kind`, `clarity`, `intensity`, `tint`, `backend`, plus
     fine-grained optical overrides `blur`, `saturate`, `tintScale`, `bevel`, `refract`, `dispersion`, `rimShine`,
     `noise`, `dim`), replacing `<Surface>`'s separate `backdrop` / `backend` / `tint` / `intensity` / `solid` props.
     On interactive controls, `variant` stays strictly semantic (`primary | secondary | outline | ghost | destructive`)
     while `material` adds optical translucency orthogonally.
   - Desktop window-level OS vibrancy keeps the distinct `Window.backdrop` (`windowBackdrop()`) vocabulary so
     OS-window chrome never collides with component-level `material`.
2. **Global `Preferences` runtime (`components/core/theme.ts`)**:
   - Serializable `Preferences` (`appearance`, `theme`, `accent`, `locale`, `contrast`, `motion: "system"|"full"|"reduced"|"none"`,
     `density: "auto"|"compact"|"comfortable"|"touch"`, `haptics`, `material: { enabled, clarity, intensity, backend }`)
     applied atomically via `applyPreferences()` / `resetPreferences()`.
   - `Preferences.material` sets global defaults for Reduce Transparency (`enabled: false`), Liquid Glass clarity
     (`"regular"` vs `"clear"`), optical `intensity`, and rendering `backend`; explicit component `material` props
     override only the fields they specify.
3. **Single source registry (`MATERIAL_REGISTRY` in `theme/material.ts`)**: each named preset maps deterministically to
   Native (`glassEffect`, iOS `UIBlurEffectStyle`, macOS `NSVisualEffectMaterial`, Windows popup `blur`), WGSL uniforms,
   and CSS `backdropFilter` fallback parameters, calibrated against macOS 26 real-device Liquid Glass at 0% / 50% / 100%
   in both light and dark modes. Themes can tune presets via `ui.controls.materials`.
4. **One physical-optics WGSL Uber-Shader (`SURFACE_MATERIAL_WGSL`)**: a single compiled GPU pipeline parameterizes all
   7 presets via uniforms, combining Apple's measured iOS/macOS 26/27 Liquid Glass color-transfer model with Fluent
   Acrylic / Smoked / Mica optics:
   - Generic normalized dual-zone convex lens (`lens_w = min(bevel * 1.6, min(half_size))`, `field_r = min(max(corner_r, lens_w), min(half_size))`)
     with mirrored backdrop sampling (`sample_mirrored`) eliminating stretched edge artifacts and corner-weighted
     7-tap spectral dispersion keeping straight-edge text razor sharp.
   - Separable 2-pass sRGB Gaussian blur (`SURFACE_HBLUR_WGSL` horizontal 1D + `SURFACE_MATERIAL_WGSL` vertical 1D, up
     to 65×65 = 4,225 effective continuous samples with zero grain/moire or linear-light red/blue violet bleed for
     `blur >= 3.5pt`, and 16/24-tap Vogel disk below `3.5pt`) driven by dual-exponential slider curves
     (`liquidGlassBlur`: `clear` `1.35 → 2.35 → 16.45 pt` with constant `T = 0.954`; `regular` `2.4 → 5.8 → 18.71 pt`
     with neutral crisp-cool emission and progressive face transfer).
   - Separate luminance/chroma face transfer (`resolveGlassTransfer`: `emission + T · (Y + L · Y(1-Y)) + G · (backdrop - Y)`):
     dark regular uses `32/255` emission + strong midtone `L = 0.583..0.647` lift + near-lossless chroma; light regular
     uses warm-white emission + vivid chroma; clear uses `0.126` emission + `T = 0.954` identically in light and dark.
   - Orthogonal dark contour (`lightAxisTangency`), transmitted-only inner bevel shadow, and super-SDR chromatic glint
     (`rim · gLuma + face · gFaceGain + chroma · gVibrancy`) with 4×–4.8× inward bleed halo (`3.58× face` on `clear`).
5. **Decoupled Native vs pure CSS backends + Progressive Blur**:
   - `native` covers both Apple/Android Liquid Glass (`glassEffect` + `glassTintColor` for `glass-clear`, `glass`,
     `mist`, `frosted`) and semantic OS vibrancy (`macos.backdrop` `NSVisualEffectMaterial`, `ios.backdropMaterial`,
     Windows popup `blur`).
   - `css` never emits `macos.backdrop` / `ios.backdropMaterial` / `windows.backdrop`, maps blur continuously via
     `resolveCssBlurRadius()`, and isolates Apple's solid-alpha OKLCH `maskImage` inside a dedicated `overflow: "hidden"`
     rounded child (`cssBackdropClipStyle`) so CoreAnimation never leaks square corners through `maskImage`.
   - `acrylic` and `mica` remain pure view-level materials (`preferShader: true`) ready to float over in-app wallpapers
     without depending on OS desktop wallpaper hooks.
   - `<ProgressiveBlur>` (co-exported with `<Surface>`) packages NSH's 5 doubling-radius `backdropFilter` + OKLCH
     `maskImage` bands, delegating to iOS 26 `scrollEdgeElement` when bound to a scroll view and falling back to a theme
     OKLCH scrim on non-blur hosts.

## Why

One shared material vocabulary across themes, `<Surface>`, and built-in overlays removes the dual `material` /
`glass` API split, faithfully reproduces platform material families (Apple Liquid Glass, WinUI Acrylic/Mica, macOS
Chrome/HUD, Shell UI) across every host, and keeps WGSL switching flash-free.

## Turned down

- Keeping `"glass"` / `"system"` / `GlassClarity` aliases alongside `MaterialPreset`: creates overlapping APIs before
  `0.1.0`.
- Compiling 7 separate WGSL shaders: risks pipeline swap flashes and prevents per-theme parameter tuning.
- Sampling OS desktop wallpaper from WGSL for window-level `mica`: `sample_backdrop(uv)` only reads in-window content;
  window-level `mica` stays on native `<Window backdrop>` while view-level `mica` uses WGSL wide diffuse blur.
