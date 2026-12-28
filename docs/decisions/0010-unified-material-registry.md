# 0010 Unified named material registry and WGSL Uber-Shader

2026-12-23. Accepted. Supersedes [0008](0008-shell-ui-glass.md). Amended by
[0011](0011-card-and-bar-replace-surface.md): `<Surface>` is gone, and only `<Button>` and `<IconButton>` take `material`.
Amended by [0012](0012-base-and-fixed-materials.md): `clarity` is gone. Amended by [0013](0013-derived-material-scale.md):
the other named materials are built on `glass` and follow `intensity` with it. Amended by
[0017](0017-solid-end-of-intensity.md): `glass` ends nearly solid at 100%.
Amended by [0018](0018-css-before-wgsl.md): CSS comes before WGSL everywhere.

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
     On interactive controls, `variant` stays strictly semantic (`primary | secondary | ghost | destructive`)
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
   - Quarter-circle bezel lens: within `bevel` pt of the edge the face samples inward by
     `refract * (1 - sqrt(1 - t²))`; inside it stays 1:1. `glass` at 50% bends its two long edges 23% further
     and rounds the corner field more, so corner shapes curl into pools. It has no center magnification: the cohesive core
     already thickens lines and strokes to native size. Fitted on macOS 26 captures at 50%
     (`glass-clear` 21 / 38 pt, `glass` 17 / 26 pt) and scaled down proportionally under 64 pt. Uses mirrored backdrop sampling (`sample_mirrored`) eliminating stretched edge artifacts and corner-weighted
     7-tap spectral dispersion keeping straight-edge text razor sharp.
   - Dual Gaussian for `glass` / `glass-clear` (`resolveBlurKernel`): a sharp 0.4 pt core (27% / 40%) over a wide layer,
     in one pass because the core needs the untouched backdrop. On `glass-clear` the mix peaks at 50% and eases to a
     single Gaussian at both ends. On `glass` the core grows to 86% toward 0%, fitted on 0% captures: the face turns
     neutral and clear while the wide layer keeps its reach. At 100% both are one Gaussian, fitted on 100% captures
     (`glass` about 12.5 pt, `glass-clear` about 13.7 pt), and the lens drops to 20% (`denseRefract`). The taps grow from 96 to about 240 toward 100%, where the bare wide layer would show grain. `sample_backdrop` is
     transparent outside the box, so the wide layer is clamped to it. On `glass` the wide layer is about 15 pt, so vivid
     neighbors tint the whole face; emission itself stays neutral. That layer ignores the lens there (`dense`), so edges
     mix in the shapes right behind them. Its core is a 27-tap contrast-weighted Gaussian on a mirrored grid, split into
     left and right halves; the half closer to the diffuse ground wins, so strokes fuse inward and text never grows
     wider or taller. Dark glass spreads it a little more. The inward pull and the dark lift fade as the core takes over
     toward 0%, where native softens evenly.
   - Every other preset is a single sRGB Gaussian: the wide layer alone for `blur >= 3.5pt`, and a 16/24-tap Vogel disk
     below it, driven by dual-exponential slider curves (`liquidGlassBlur`: `clear` `1.35 → 2.35 → 15.20 pt`; `regular`
     `2.4 → 7.00 → 18.71 pt` with neutral crisp-cool emission and progressive face transfer).
   - One `<Shader>` per surface, with the content inside it. On iOS `sample_backdrop` is the window without the reader's
     own view, unlike macOS, which also leaves out everything drawn above the reader. Content beside the shader is
     refracted into its own glass there, and a separate pre-blur shader is never seen by the second pass, which leaves
     vertical streaks.
   - The shader honors the alpha of `sample_backdrop`. On the web the picture is clipped by scroll views, so a surface out
     of sight, or one scrolling in before its next frame, reads transparent; the missing part stays see-through under the
     tint instead of flashing black. Blur at the edge of the picture keeps at least half its taps and stays opaque.
   - The shader path casts no elevation shadow on iOS. NSH pictures the whole window on the main thread for each frame in
     which anything moves, and Core Graphics blurs every `boxShadow` on screen again in each picture. On the simulator,
     scrolling a list of shadowed glass cards took 973 ms per step against 346 ms without shadows.
   - Separate luminance/chroma face transfer (`resolveGlassTransfer`:
     `emission + T · (Y + L · Y(1-Y)) + G · (backdrop - Y)`): `glass` at 50% is fitted on native captures as a dense face with low `T` and high `G` (light `0.215` /
     `0.55`, jointly on three themes; dark `0.36` / `0.85`), so backdrop shapes read as tints. Over-range colors
     compress toward luma and scale down instead of clipping per channel, which would turn blue cyan; `mist` / `frosted`
     stay more transmissive; dark clear at 50% uses about `0.126` emission + `T = 0.954`, slightly lighter over black
     toward 0%. Each value runs through its fits at 0%, 50% and 100% (`captured`) and the structure stays: `glass` goes
     from light `0.385` / `0.5` and dark `0.44` / `0.55` at 0% to light `0.14` / `0.367` and dark `0.413` / `0.661` at
     100%. Decision 0017 replaces the 100% values of `glass`.
   - The directional corner glint fades to 20% from 50% to 100% (`glintDirection`), where native keeps only an even 1 pt
     hairline.
   - Light `glass` replaces the dark contour with a crisp 1 pt white hairline along its top and bottom edges.
   - Orthogonal dark contour (`lightAxisTangency`), transmitted-only inner bevel shadow, and super-SDR chromatic glint
     (`rim · gLuma + face · gFaceGain + chroma · gVibrancy`) with 4×–4.8× inward bleed halo (`3.58× face` on `clear`).
5. **Decoupled Native vs pure CSS backends + Progressive Blur**:
   - `native` covers both Apple/Android Liquid Glass (`glassEffect` + `glassTintColor` for `glass-clear`, `glass`,
     `mist`, `frosted`) and semantic OS vibrancy (`macos.backdrop` `NSVisualEffectMaterial`, `ios.backdropMaterial`,
     Windows popup `blur`).
   - `css` never emits `macos.backdrop` / `ios.backdropMaterial` / `windows.backdrop`, maps blur continuously via
     `resolveCssBlurRadius()`, and isolates Apple's solid-alpha OKLCH `maskImage` inside a dedicated
     `overflow: "hidden"` rounded child (`cssBackdropClipStyle`) so CoreAnimation never leaks square corners through `maskImage`.
     `glass` near 50% uses a translucent mask over a wide blur there, with a 1.6 px blur stacked on top
     (`cssBackdropCoreStyle`): the CSS form of the dual Gaussian, down to one wide blur at 100%. AppKit blurs a
     downsampled backdrop, so a small radius still looks soft; toward 0% the blur layers of `glass` and `glass-clear`
     fade out through their masks instead, and the sharp backdrop shows through. `glass-clear` lifts the face with an
     additive `plus-lighter` film rather than white alpha, which grays the backdrop.
   - `acrylic` and `mica` remain pure view-level materials ready to float over in-app wallpapers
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
