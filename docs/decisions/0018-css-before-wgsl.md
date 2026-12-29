# 0018 Native, then CSS, then WGSL

2026-12-28. Superseded by [0020](0020-layers-and-glass.md).
Amends [0010](0010-unified-material-registry.md), [0013](0013-derived-material-scale.md) and
[0014](0014-materials-per-appearance.md). Amended by [0019](0019-materials-by-layer.md): a theme no longer puts WGSL first.

## Context

Where the system has no glass, every surface went to ui's WGSL shader, and CSS was what was left when no shader could run.
That shader reads what lies behind it. When something there moves, NSH pictures the page again with its own renderer and
hands the picture to the shader, up to once for each displayed frame.

Measured on an M4 Mac mini with macOS 27, in a window of 900 by 640 points at 60 Hz, with a shape turning behind the glass:

| Glass on the page   | Native or CSS, app CPU | WGSL, app CPU | WGSL, frames per second |
| ------------------- | ---------------------- | ------------- | ----------------------- |
| None                | 3%                     |               | 60                      |
| 32 controls         | 3%                     | 63%           | 60                      |
| A bar and a sidebar | 3%                     | 68%           | 54 to 57                |

Two large surfaces cost as much as 32 controls, which suggests that most of the price is the picture and not the number or the size
of what is drawn. On a page where nothing moves, all three cost the same as no glass. Battery use, and systems other than
macOS, were not measured.

What WGSL adds over CSS is the bend at the edge.

## Decision

1. **Every material goes native, then CSS, then WGSL, then solid,** for a control, a bar, an overlay and a `Panel` alike, on
   every system. WGSL is what keeps glass on Linux and on Android before 12, where CSS cannot blur.
2. **A derived material without a system material in a macOS window goes to CSS.** So does a `Bar` or `Panel` with a `blur`
   of its own, which native glass cannot take.
3. **What is asked for by name is not reordered:** an explicit `backend`, and a theme's `preferShader`. WGSL suits a page
   shown for its looks, with little moving behind the glass.
4. **Until the shader has drawn its first frame, its view shows the material's plain fill,** so text never lies on the bare
   page. Some Windows drivers take seconds to compile a shader.
5. **The shader draws at full resolution.** At half resolution the grain of `acrylic` and `mica` turns visibly coarse in
   light appearance.
6. **Glass stays off what scrolls in numbers.** List rows and `Card` have none.

## Consequences

- Where the system draws the glass or the material, nothing changes.
- On Windows, the web and older Apple and Android systems, glass loses the bend at the edge and keeps its fill, edge light
  and blur.
- In a macOS window dark `acrylic` no longer flattens the lightness of what is behind it, which only WGSL can do.
- Components keep the layout that puts their content inside a shader, because Linux and an explicit `backend` need it.

## Turned down

- Removing WGSL: simpler components, but Linux and old Android would draw everything solid.
- WGSL before CSS for bars, modals and panels only: they are few, but two of them already cost as much as 32 controls.
