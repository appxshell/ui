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
   7 presets via uniforms (`blur`, `saturate`, `tint_scale`, `bevel`, `refract`, `dispersion`, `rim_shine`,
   `inner_shade`, `noise`, `luminosity`, `dim`, `corner_r`, `dark_mode`, `glow`, `glow_x`, `glow_y`), delivering:
   - Generic normalized dual-zone convex lens (`lens_w = min(bevel * 1.6, min(half_size))`, `field_r = min(max(corner_r, lens_w), min(half_size))`)
     combining a steep outer lip (`exp(-(t / 0.1)^1.8)`) with a smooth inner dome (`sin(π * t^0.85) * (1 - lip) * (1 - t)`)
     so corner shapes curve smoothly into corner arcs on arbitrary aspect ratios.
   - 16/32/64-tap adaptive linear-light Vogel-disk Gaussian blur with 2× physical-pixel Jimenez blue-noise IGN and
     silhouette masking (`step(tap_sdf, 0.5)`), 7-tap spectral dispersion on the outer lip, cool-crystal absorption
     (`topDim`), calibrated frosted body tones (cool silver in light, smoky slate in dark), `0.78×` dark specular rim,
     and hue-preserving interactive press glow (`L' = L^(1/(1+glow))`).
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
