// Layer backdrop, unified cross-platform material runtime bridge, WGSL Uber-Shader, and overlay chrome factories.
// Control face paint, focus rings and optional native control registration live in `./faces.ts`.

import {
  type BackdropMaterial,
  context,
  type MacOsBackdrop,
  platform,
  type ScrollEdgeElement,
  shadersAvailable,
  type ShaderUniform,
  token,
  type ViewRef,
  type ViewStyle,
  type WindowsBackdrop,
} from "nsh";
import { titleBar } from "nsh/desktop";

import {
  type AppearanceValue,
  applyMaterialOptics,
  type EdgeFadeOptions,
  type Layer,
  type Material,
  MATERIAL_REGISTRY,
  materialIntensityFactor,
  type MaterialPath,
  type MaterialPreset,
  type MaterialProp,
  type MaterialSpec,
  normalizeMaterialProp,
  PROGRESSIVE_BLUR_LAYERS,
  type ProgressiveBlurEdge,
  resolveBlurKernel,
  resolveCssMaterialStyle,
  resolveEdgeFadeMask,
  resolveGlassTransfer,
  resolveMaterialIntensity,
  resolveMaterialPath,
  resolvePlatformBackdrop,
  resolveProgressiveBlurLayers,
  supportsCssBlur,
  supportsNativeGlass,
  type SurfaceHost,
  type SurfaceSlot,
  type WindowBackdrop,
} from "../../theme";
import { captured } from "../../theme/material";
import { cornerCurve, modeKey, readColor, resolvePaint, scaleColorAlpha, setColorAlpha } from "./faces";
import { springMotion } from "./motion";
import {
  currentControls,
  currentLayers,
  currentMotion,
  currentWindowBackdrop,
  effectiveMotionMode,
  isContrastHigh,
  isMaterialEnabled,
  preferredMaterialBackend,
  preferredMaterialClarity,
  preferredMaterialIntensity,
} from "./theme";

export {
  type EdgeFadeOptions,
  MATERIAL_CLARITIES,
  MATERIAL_INTENSITIES,
  MATERIAL_INTENSITY_FACTOR,
  MATERIAL_PRESETS,
  MATERIAL_REGISTRY,
  type Material,
  type MaterialBackend,
  type MaterialClarity,
  type MaterialIntensity,
  materialIntensityFactor,
  type MaterialOpticsOverride,
  type MaterialOptions,
  type MaterialPath,
  type MaterialPreset,
  type MaterialProp,
  type MaterialSpec,
  PROGRESSIVE_BLUR_LAYERS,
  type ProgressiveBlurEdge,
  resolveCssBlurRadius,
  resolveMaterialIntensity,
  type SurfaceHost,
  type SurfaceIntensity,
  type SurfaceSlot,
} from "../../theme";

/**
 * Reactive accessor propagated by active translucent layers; nested surfaces read it inside `computed` and degrade to
 * solid.
 */
export const InsideTranslucent = context<() => boolean>(() => false);

/** Options bag accepted by `resolveSurface()`. */
export type ResolveSurfaceOptions = {
  /** Which stacking layer this surface belongs to. */
  layer: Layer;
  /**
   * Unified optical material configuration (`boolean`, preset shorthand `"glass"` / `"glass-clear"` / `"mist"` /
   * `"frosted"` / `"acrylic"` / `"smoked"` / `"mica"` / `"none"`, or a structured `MaterialOptions` object). Defaults
   * to the theme layer's material and inherits global `Preferences.material`.
   */
  material?: MaterialProp;
  /**
   * Optional semantic fallback tint supplied by interactive controls (e.g. primary/destructive glass buttons) when the
   * caller did not explicitly specify `material.tint` or `tint: null`.
   */
  defaultTint?: string;
  /** Whether the surface sits inside the main window (`"view"`, default) or a separate popup window (`"popup"`). */
  host?: SurfaceHost;
  /** Semantic role overriding the default macOS `NSVisualEffectMaterial` and blending mode. */
  slot?: SurfaceSlot;
  /**
   * Corner radius in points forwarded to the WGSL SDF (`corner_r`) and Apple CSS clipping layer so refraction &
   * specular rim match the container corners.
   */
  cornerRadius?: number;
  /** Enable interactive liquid glass response on iOS 26 / macOS 27 / Android 13+, WGSL, and CSS. */
  interactive?: boolean;
  /** Include the layer's elevation drop shadow when present (default `true`). */
  elevation?: boolean;
  /**
   * Whether this surface is nested inside an active translucent ancestor (read in the component body via
   * `InsideTranslucent()`).
   */
  nested?: boolean;
  /** Allow resolving to the WGSL `<Shader>` backend (defaults to `true` when `host === "view"`, `false` for `"popup"`). */
  allowShader?: boolean;
};

/**
 * Unified cross-platform WGSL material Uber-Shader (decision 0010):
 *
 * One compiled GPU pipeline drives all 7 named view-level materials (`clear`, `glass`, `mist`, `frosted`, `acrylic`,
 * `smoked`, `mica`) purely via uniforms, eliminating pipeline-rebuild flashes when switching themes or materials:
 *
 * - True-corner rounded-box SDF (`corner_r`) + finite-difference edge normals (`∇sdf`) and 3D bevel height field
 * - Quarter-circle bezel lens: inward sampling by `refract * (1 - sqrt((2 - x) * x))` within `bevel` of the edge, 1:1
 *   inside; `glass` bends its long edges a little further
 * - Dual Gaussian on `glass` / `glass-clear`: sharp core + wide diffuse layer (`resolveBlurKernel`)
 * - Edge chromatic RGB wavelength dispersion (`dispersion`) with 5-tap spectral blend on clear glass
 * - Adaptive Golden-Angle Vogel disk Gaussian blur with per-pixel Interleaved Gradient Noise rotation (zero ringing)
 * - Fluent-style luminosity flattening (`luminosity`), saturation lift (`saturate`), HUD dimming (`dim`), and fine
 *   film-grain noise (`noise`) for Acrylic & view-level Mica over in-app wallpapers
 * - Volumetric inner bevel shading, 3D Fresnel grazing lift, and warm bottom caustic (`inner_shade`)
 * - IOS 26 45-degree diagonal dual-edge specular rim (`rim_shine`, softened 0.55x + subtle outer anchor in dark mode)
 * - Hue-preserving interactive press glow (`L' = L^(1/(1+glow))`) radiating from the pointer contact point
 */
/**
 * Pass 1 of separable 2-pass WGSL Gaussian blur (horizontal 1D sRGB convolution matching CoreAnimation UI blur without
 * linear-light red/blue violet bleed, zero random jitter, zero moire/grain). Mounted directly beneath
 * `SURFACE_MATERIAL_WGSL` when `blur >= 3.5pt`, except on `glass` / `glass-clear`, which blur in one pass; combined
 * with Pass 2's vertical 1D Gaussian pass it yields up to 65x65 = 4,225 effective continuous 2D Gaussian samples at
 * only 65+65 sequential taps.
 */
export const SURFACE_HBLUR_WGSL = `
struct Uniforms {
  sigma: f32,
  corner_r: f32,
}

fn sample_mirrored(uv: vec2f) -> vec4f {
  let m = vec2f(1.0, 1.0) - abs(fract(uv * 0.5) * 2.0 - vec2f(1.0, 1.0));
  return sample_backdrop(clamp(m, vec2f(0.001, 0.001), vec2f(0.999, 0.999)));
}

fn sd_round_box(p: vec2f, b: vec2f, r: f32) -> f32 {
  let q = abs(p) - b + vec2f(r, r);
  let m = max(q, vec2f(0.0));
  let m2 = m * m;
  let m4 = m2 * m2;
  let corner_d = mix(length(m), sqrt(sqrt(m4.x + m4.y)), 0.42);
  return corner_d + min(max(q.x, q.y), 0.0) - r;
}

fn shade(uv: vec2f) -> vec4f {
  let size = max(nsh.size, vec2f(1.0, 1.0));
  let half_size = size * 0.5;
  let corner_r = min(max(uniforms.corner_r, 0.0), min(half_size.x, half_size.y));
  let sigma = max(uniforms.sigma, 0.5);
  let reach = sigma * 2.25;
  let steps = select(select(32, 20, sigma <= 12.0), 12, sigma <= 6.0);
  let step_pt = reach / f32(steps);
  let step_x = step_pt / size.x;
  let inv_2s2 = 0.5 / (sigma * sigma);

  let c0 = sample_mirrored(uv);
  var acc = c0;
  var total = 1.0;

  for (var i: i32 = 1; i <= 32; i = i + 1) {
    if (i > steps) {
      break;
    }
    let d = f32(i) * step_pt;
    let w_base = exp(-d * d * inv_2s2);
    let dx = f32(i) * step_x;

    let uv1 = uv + vec2f(dx, 0.0);
    let w1 = w_base * step(sd_round_box(uv1 * size - half_size, half_size, corner_r), 0.5);
    if (w1 > 0.0001) {
      acc += sample_mirrored(uv1) * w1;
      total += w1;
    }

    let uv2 = uv - vec2f(dx, 0.0);
    let w2 = w_base * step(sd_round_box(uv2 * size - half_size, half_size, corner_r), 0.5);
    if (w2 > 0.0001) {
      acc += sample_mirrored(uv2) * w2;
      total += w2;
    }
  }
  return acc / max(total, 0.0001);
}
`;

export const SURFACE_MATERIAL_WGSL = `
struct Uniforms {
  tint: vec4f,
  rim: vec4f,
  emission: vec4f,
  transfer: vec4f,
  glint_params: vec4f,
  contour_cfg: vec2f,
  kernel: vec4f,
  dense: f32,
  fold: f32,
  blur: f32,
  saturate: f32,
  tint_scale: f32,
  bevel: f32,
  refract: f32,
  dispersion: f32,
  rim_mode: f32,
  rim_shine: f32,
  glint_direction: f32,
  inner_shade: f32,
  noise: f32,
  luminosity: f32,
  gain: f32,
  corner_r: f32,
  dark_mode: f32,
  glow: f32,
  glow_x: f32,
  glow_y: f32,
}

fn sample_mirrored(uv: vec2f) -> vec4f {
  let m = vec2f(1.0, 1.0) - abs(fract(uv * 0.5) * 2.0 - vec2f(1.0, 1.0));
  return sample_backdrop(clamp(m, vec2f(0.001, 0.001), vec2f(0.999, 0.999)));
}

fn hash_noise(p: vec2f) -> f32 {
  let cell = bitcast<vec2u>(vec2i(floor(p)));
  var h = cell.x * 374761393u + cell.y * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  h = h ^ (h >> 16u);
  return f32(h & 0x00ffffffu) / 16777216.0;
}

// High-frequency Interleaved Gradient Noise (Jimenez) aligned to 2x Retina physical pixels (zero beat-frequency aliasing).
fn ign_blue(p: vec2f) -> f32 {
  let q = floor(p * 2.0);
  return fract(52.9829189 * fract(dot(q, vec2f(0.06711056, 0.00583715))));
}

fn sd_round_box(p: vec2f, b: vec2f, r: f32) -> f32 {
  let q = abs(p) - b + vec2f(r, r);
  let m = max(q, vec2f(0.0));
  let m2 = m * m;
  let m4 = m2 * m2;
  // Blend Euclidean L2 and L4 norms (zero pow(), NaN-free across every GPU) to approximate Apple continuous squircle curvature.
  let corner_d = mix(length(m), sqrt(sqrt(m4.x + m4.y)), 0.42);
  return corner_d + min(max(q.x, q.y), 0.0) - r;
}

// Circular-corner distance for the lens field: the squircle blend above reads too deep inside corners and weakens the bend.
fn sd_lens(p: vec2f, b: vec2f, r: f32) -> f32 {
  let q = abs(p) - b + vec2f(r, r);
  return length(max(q, vec2f(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

fn sample_vblur(center_uv: vec2f, sigma: f32, size: vec2f, half_size: vec2f, corner_r: f32) -> vec4f {
  let reach = sigma * 2.25;
  let steps = select(select(32, 20, sigma <= 12.0), 12, sigma <= 6.0);
  let step_pt = reach / f32(steps);
  let step_y = step_pt / size.y;
  let inv_2s2 = 0.5 / (sigma * sigma);

  let c0 = sample_mirrored(center_uv);
  var acc = c0;
  var total = 1.0;

  for (var i: i32 = 1; i <= 32; i = i + 1) {
    if (i > steps) {
      break;
    }
    let d = f32(i) * step_pt;
    let w_base = exp(-d * d * inv_2s2);
    let dy = f32(i) * step_y;

    let uv1 = center_uv + vec2f(0.0, dy);
    let w1 = w_base * step(sd_round_box(uv1 * size - half_size, half_size, corner_r), 0.5);
    if (w1 > 0.0001) {
      acc += sample_mirrored(uv1) * w1;
      total += w1;
    }

    let uv2 = center_uv - vec2f(0.0, dy);
    let w2 = w_base * step(sd_round_box(uv2 * size - half_size, half_size, corner_r), 0.5);
    if (w2 > 0.0001) {
      acc += sample_mirrored(uv2) * w2;
      total += w2;
    }
  }
  return acc / max(total, 0.0001);
}

// Dual Gaussian of native Liquid Glass (sRGB): kernel.y of a sharp core (sigma kernel.x) over a wide diffuse layer
// (sigma kernel.z). On dense glass the diffuse layer sits in front of the lens, so it samples from diffuse_uv, the
// undisplaced position, and edges pick up the shapes right behind them. Wide taps are Gaussian importance-sampled on a fixed golden-angle spiral: equal weights, no grain.
fn sample_dual(center_uv: vec2f, diffuse_uv: vec2f, inv: vec2f, size: vec2f, half_size: vec2f, corner_r: f32) -> vec4f {
  let s = uniforms.kernel.x * inv;
  let sharp = 0.25 * (
    sample_mirrored(center_uv + vec2f(s.x, s.y)) +
    sample_mirrored(center_uv + vec2f(-s.x, s.y)) +
    sample_mirrored(center_uv + vec2f(s.x, -s.y)) +
    sample_mirrored(center_uv + vec2f(-s.x, -s.y))
  );
  let sigma = uniforms.kernel.z;
  let rot = ign_blue(center_uv * size) * 6.2831853;
  // Taps grow with sigma as the sharp core fades toward 100%, where the wide layer shows bare and grain would be visible.
  // Dense glass is as wide at 50%, but its core (27%) hides the grain, so it only starts growing from there.
  let bare = mix(1.0, clamp(1.0 - uniforms.kernel.y / 0.27, 0.0, 1.0), uniforms.dense);
  let taps = select(clamp(i32(sigma * 18.0 * bare), 96, 256), 48, sigma <= 4.0);
  var acc = sharp * 0.001;
  var total = 0.001;
  for (var i: i32 = 0; i < 256; i = i + 1) {
    if (i >= taps) {
      break;
    }
    let u = (f32(i) + 0.5) / f32(taps);
    let r = sigma * sqrt(-2.0 * log(1.0 - u * 0.97));
    let angle = f32(i) * 2.39996323 + rot;
    let tap_uv = diffuse_uv + vec2f(cos(angle), sin(angle)) * r * inv;
    if (sd_round_box(tap_uv * size - half_size, half_size, corner_r) <= 0.5) {
      acc += sample_mirrored(tap_uv);
      total += 1.0;
    }
  }
  let diffuse = acc / total;
  if (uniforms.dense <= 0.001) {
    return mix(diffuse, sharp, uniforms.kernel.y);
  }
  // Cohesive core of dense glass: a small Gaussian split into a left and a right half, each leaning to the taps that
  // stand out most from the diffuse layer. The calmer half wins, so gaps between strokes close while the outer outline
  // pulls inward instead of spreading. The kernel is narrower vertically, so lines of text and rules keep their height.
  let luma_w = vec3f(0.2126, 0.7152, 0.0722);
  let ground = dot(diffuse.rgb, luma_w);
  // Full from 50% intensity up. Toward 0% the core carries the whole face and native softens it evenly, so the pull fades.
  let cohesion = min((1.0 - uniforms.kernel.y) / 0.72, 1.0);
  var left = vec4f(0.0);
  var right = vec4f(0.0);
  var left_y = vec2f(0.0);
  var right_y = vec2f(0.0);
  // Mirrored grid: both halves see the same tap pattern, so comparing them adds no texture. Dark glass blurs a little more,
  // because bright strokes on a dark ground stay readable longer.
  let spread = select(vec2f(1.0), vec2f(1.25, 1.4), uniforms.dark_mode > 0.5) * (uniforms.kernel.x / 0.4) * inv;
  for (var j: i32 = 0; j < 27; j = j + 1) {
    let at = vec2f(f32(j % 9 - 4) * 0.6, f32(j / 9 - 1) * 0.6);
    let tap = sample_mirrored(center_uv + at * spread).rgb;
    let y = dot(tap, luma_w);
    let w = exp(-0.5 * (at.x * at.x / 1.6 + at.y * at.y / 0.3));
    let yw = w * (cohesion * ((y - ground) * (y - ground)) + 0.05);
    let side = clamp(0.5 + at.x * 0.6, 0.0, 1.0);
    left += vec4f(tap - vec3f(y), 1.0) * w * (1.0 - side);
    right += vec4f(tap - vec3f(y), 1.0) * w * side;
    left_y += vec2f(y, 1.0) * yw * (1.0 - side);
    right_y += vec2f(y, 1.0) * yw * side;
  }
  let l = left_y.x / left_y.y;
  let r = right_y.x / right_y.y;
  let l_pull = (l - ground) * (l - ground) + 0.0005;
  let r_pull = (r - ground) * (r - ground) + 0.0005;
  let calm = mix(0.5, l_pull / (l_pull + r_pull), cohesion);
  // Dark glass also lifts bright strokes off the ground to offset the diffuse layer; light glass already matches.
  var core_l = mix(l, r, calm);
  core_l += select(0.0, 0.85 * cohesion, uniforms.dark_mode > 0.5) * max(core_l - ground, 0.0);
  let core = vec4f(vec3f(core_l) + mix(left.rgb / left.a, right.rgb / right.a, calm), sharp.a);
  return mix(diffuse, mix(sharp, core, uniforms.dense), uniforms.kernel.y);
}

fn sample_vogel(center_uv: vec2f, radius: f32, inv: vec2f, rot: f32, size: vec2f, half_size: vec2f, corner_r: f32) -> vec4f {
  let center = sample_mirrored(center_uv);
  if (radius < 0.2) {
    return center;
  }
  let taps = select(24, 16, radius <= 2.2);
  let f_taps = f32(taps);
  var accum_rgb = center.rgb * center.rgb;
  var accum_a = center.a;
  var total_w = 1.0;
  let golden = 2.39996323;
  for (var i: i32 = 1; i <= 24; i = i + 1) {
    if (i > taps) {
      break;
    }
    let fi = f32(i);
    let t = sqrt((fi - 0.5) / f_taps);
    let angle = fi * golden + rot;
    let offset = vec2f(cos(angle), sin(angle)) * (t * radius) * inv;
    let tap_uv = center_uv + offset;
    let tap_sdf = sd_round_box(tap_uv * size - half_size, half_size, corner_r);
    let w = exp(-2.2 * t * t) * step(tap_sdf, 0.5);
    if (w > 0.0001) {
      let s = sample_mirrored(tap_uv);
      accum_rgb += (s.rgb * s.rgb) * w;
      accum_a += s.a * w;
      total_w += w;
    }
  }
  let inv_w = 1.0 / max(total_w, 0.0001);
  return vec4f(sqrt(max(accum_rgb * inv_w, vec3f(0.0))), accum_a * inv_w);
}

fn shade(uv: vec2f) -> vec4f {
  let size = max(nsh.size, vec2f(1.0, 1.0));
  let inv = vec2f(1.0 / size.x, 1.0 / size.y);
  let px = uv * size;
  let half_size = size * 0.5;
  let corner_r = min(max(uniforms.corner_r, 0.0), min(half_size.x, half_size.y));

  let p = px - half_size;
  let sdf = sd_round_box(p, half_size, corner_r);
  let dist_in = max(-sdf, 0.0);

  let e = 1.25;
  let dx = sd_round_box(p + vec2f(e, 0.0), half_size, corner_r) - sdf;
  let dy = sd_round_box(p + vec2f(0.0, e), half_size, corner_r) - sdf;
  let dir = normalize(vec2f(dx, dy) + vec2f(0.00001, 0.00001));

  // Quarter-circle bezel lens (native Liquid Glass): every pixel within lens_h of the edge samples inward along the edge
  // normal by refract * (1 - sqrt(1 - t^2)), t = 1 at the edge and 0 at lens_h; the face inside stays 1:1.
  // Controls under 64pt scale the whole lens down. Depth follows the true silhouette
  // and field_r rounds the direction, so the fold wraps around corners without a crease (fold below 1 tightens it).
  let min_side = min(size.x, size.y);
  let lens_scale = min(min_side / 64.0, 1.0);
  let lens_h = min(uniforms.bevel * lens_scale, min_side * 0.5);
  let field_r = min(max(corner_r, lens_h * mix(1.3, 1.75, uniforms.dense)), min_side * 0.5) * uniforms.fold;
  let f_sdf = sd_lens(p, half_size, field_r);
  let fdx = sd_lens(p + vec2f(e, 0.0), half_size, field_r) - f_sdf;
  let fdy = sd_lens(p + vec2f(0.0, e), half_size, field_r) - f_sdf;
  let way = normalize(vec2f(fdx, fdy) + vec2f(0.00001, 0.00001));

  let radius = max(uniforms.blur, 0.0);
  var bend = vec2f(0.0, 0.0);
  var lens = 0.0;
  if (uniforms.refract > 0.001 && lens_h > 0.5) {
    // Dense glass blends in the rounder field depth, so shapes in corners curl into round pools like native.
    let depth = mix(dist_in, max(-f_sdf, 0.0), 0.35 * uniforms.dense);
    let t = clamp(1.0 - depth / lens_h, 0.0, 1.0);
    lens = 1.0 - sqrt(max(1.0 - t * t, 0.0));
    bend = -way * (uniforms.refract * lens_scale * lens) * inv;
    // Dense glass bends its two long edges a little further, so they pick up shapes from deeper inside the face.
    let across = select(vec2f(1.0, 0.0), vec2f(0.0, 1.0), size.y <= size.x);
    let offset = dot(p, across);
    let edge_t = clamp(1.0 - (min_side * 0.5 - abs(offset)) / lens_h, 0.0, 1.0);
    let edge_lens = 1.0 - sqrt(max(1.0 - edge_t * edge_t, 0.0));
    bend -= across * sign(offset) * (0.23 * uniforms.refract * lens_scale * uniforms.dense * edge_lens) * inv;
  }
  let base_uv = uv + bend;

  var bg = vec4f(0.0);
  if (uniforms.kernel.w > 1.5) {
    bg = sample_dual(base_uv, mix(base_uv, uv, uniforms.dense), inv, size, half_size, corner_r);
  } else if (uniforms.kernel.w > 0.5) {
    // Pass 1 already convolved horizontally; complete the separable Gaussian vertically at the refracted UV.
    bg = sample_vblur(base_uv, max(uniforms.kernel.z, 0.5), size, half_size, corner_r);
  } else {
    let rot = ign_blue(px) * 6.2831853;
    bg = sample_vogel(base_uv, radius, inv, rot, size, half_size, corner_r);
  }

  // Subtle 7-tap spectral chromatic dispersion confined to corners and the steep outer lens (keeps straight-edge text sharp).
  let bend_len = length(bend);
  let corner_weight = clamp(abs(p.x * p.y) / max(half_size.x * half_size.y, 1.0) * 2.6, 0.0, 1.0);
  let disp_fade = (1.0 - smoothstep(4.0, 14.0, radius)) * lens * corner_weight;
  if (uniforms.dispersion > 0.001 && bend_len > 0.0002 && disp_fade > 0.02) {
    let spread = bend * uniforms.dispersion * 0.65 * disp_fade;
    let sa = sample_mirrored(base_uv + spread).rgb;
    let sb = sample_mirrored(base_uv + spread * 0.6667).rgb;
    let sc = sample_mirrored(base_uv + spread * 0.3333).rgb;
    let sd = bg.rgb;
    let sf = sample_mirrored(base_uv - spread * 0.3333).rgb;
    let sg = sample_mirrored(base_uv - spread * 0.6667).rgb;
    let sk = sample_mirrored(base_uv - spread).rgb;
    let spectral = vec3f(
      (sa.r + sb.r * 0.6667 + sc.r * 0.3333) * 0.5,
      (sb.g * 0.3333 + sc.g * 0.6667 + sd.g + sf.g * 0.6667 + sg.g * 0.3333) / 3.0,
      (sf.b * 0.3333 + sg.b * 0.6667 + sk.b) * 0.5,
    );
    bg = vec4f(mix(bg.rgb, spectral, 0.45 * disp_fade), bg.a);
  }

  let luma_w = vec3f(0.2126, 0.7152, 0.0722);
  let use_glass_model = uniforms.emission.w > 0.5;
  var rgb = vec3f(0.0);
  var transmitted = vec3f(0.0);
  let bg_luma = dot(bg.rgb, luma_w);

  if (use_glass_model) {
    // Apple iOS/macOS 26/27 luminance/chroma split face transfer:
    //   face = emission + T * (Y + L * Y * (1 - Y)) + G * (backdrop - Y)
    // Keeps dark glass deep (32/255 emission) while lifting midtone luminance and preserving vivid color chroma,
    // and keeps clear glass crisp and transmissive (T = 0.954) across the entire 0..1 slider.
    let trans_t = uniforms.transfer.x;
    let luma_lift = uniforms.transfer.y;
    let chroma_gain = uniforms.transfer.z;
    let has_explicit_tint = uniforms.transfer.w > 0.5;

    let lifted_y = clamp(bg_luma + luma_lift * bg_luma * (1.0 - bg_luma), 0.0, 1.0);
    transmitted = vec3f(lifted_y * trans_t) + (bg.rgb - vec3f(bg_luma)) * chroma_gain;
    var face = uniforms.emission.rgb + transmitted;
    // Per-channel clipping drops only the overflowing channel, turning blue cyan. Dense glass keeps the hue: a slight
    // overflow desaturates toward luma, a strong one also darkens (scales down), as native does over vivid shapes.
    let face_y = dot(face, luma_w);
    let face_peak = max(face.r, max(face.g, face.b));
    if (face_peak > 1.0) {
      let fit_gamut = clamp((1.0 - face_y) / max(face_peak - face_y, 0.0001), 0.0, 1.0);
      let desaturated = mix(vec3f(face_y), face, fit_gamut);
      let darken = clamp((face_peak - 1.0) * 3.0, 0.0, 0.6);
      face = mix(face, mix(desaturated, face / face_peak, darken), uniforms.dense);
    }
    rgb = clamp(face, vec3f(0.0), vec3f(1.0));

    if (has_explicit_tint && uniforms.tint.a > 0.001) {
      let tint_a = clamp(uniforms.tint.a, 0.0, 0.85);
      rgb = mix(rgb, uniforms.tint.rgb, tint_a);
      transmitted *= (1.0 - tint_a);
    }
  } else {
    // Specialty materials (acrylic, smoked, mica): Fluent luminosity flattening + HUD dimming + theme veil.
    let raw_gained = clamp(bg.rgb * max(uniforms.gain, 0.1), vec3f(0.0), vec3f(1.0));
    let luma = dot(raw_gained, luma_w);
    var color = clamp(mix(vec3f(luma), raw_gained, uniforms.saturate), vec3f(0.0), vec3f(1.0));
    if (uniforms.luminosity > 0.001) {
      let target_luma = dot(uniforms.tint.rgb, luma_w);
      let blended_luma = mix(luma, target_luma, clamp(uniforms.luminosity, 0.0, 1.0));
      color = clamp(color + vec3f(blended_luma - luma), vec3f(0.0), vec3f(1.0));
    }
    let backdrop = mix(uniforms.tint.rgb, color, clamp(bg.a, 0.0, 1.0));
    let base_tint_a = clamp(uniforms.tint.a * uniforms.tint_scale, 0.0, 0.94);
    let dark_tint = mix(uniforms.tint.rgb, vec3f(0.23, 0.23, 0.23), 0.45);
    let eff_tint = select(uniforms.tint.rgb, dark_tint, uniforms.dark_mode > 0.5);
    transmitted = backdrop * (1.0 - base_tint_a);
    rgb = mix(backdrop, eff_tint, base_tint_a);
  }

  // Ultra-fine 1-physical-pixel micro-frost grain (aligned to 2x Retina pixels with restrained amplitude).
  if (uniforms.noise > 0.0001) {
    let dark_frost_fade = select(1.0, 0.32 * (1.0 - smoothstep(8.0, 18.0, radius) * 0.65), uniforms.dark_mode > 0.5);
    let grain_amp = uniforms.noise * dark_frost_fade;
    let grain = (hash_noise(px * 2.0 + vec2f(17.3, 31.7)) - 0.52) * grain_amp;
    rgb = clamp(rgb + vec3f(grain), vec3f(0.0), vec3f(1.0));
  }

  // Orthogonal dark contour, transmitted-only inner bevel shadow, and Apple super-SDR chromatic glint + 4x bleed:
  let light_dir = vec2f(-0.70710678, -0.70710678);
  let perp_dir = vec2f(0.70710678, -0.70710678);
  let tangency = abs(dot(dir, perp_dir));
  let contour_strength = uniforms.glint_params.w;
  let contour_dir_cfg = uniforms.contour_cfg.x;
  let bevel_shadow_strength = uniforms.contour_cfg.y;

  // 1. Dark contour concentrated perpendicular to the light axis so it never dims the lit +-45deg glint edges.
  //    In light mode, absorb toward cool glass shadow rather than harsh pure black for a crystalline edge.
  var edge_absorb = 0.0;
  if (contour_strength > 0.001 && dist_in < 1.6) {
    let contour_dir = mix(1.0, tangency, clamp(contour_dir_cfg, 0.0, 1.0));
    let contour_band = 1.0 - smoothstep(0.0, 1.3, dist_in);
    let mode_contour = select(0.62, 1.0, uniforms.dark_mode > 0.5);
    edge_absorb = clamp(contour_band * contour_strength * contour_dir * mode_contour, 0.0, 0.88);
    // Derive edge absorption from the actual sampled backdrop (darkened & softly desaturated) so light glass never
    // imposes a hardcoded cool-blue rim over warm/red/amber backgrounds.
    let light_contour_target = bg.rgb * 0.26 + vec3f(bg_luma * 0.06);
    let contour_target = select(light_contour_target, vec3f(0.0, 0.0, 0.0), uniforms.dark_mode > 0.5);
    rgb = mix(rgb, contour_target, edge_absorb);
  }

  // 2. Inner bevel shadow absorbs transmitted backdrop light only (never darkens emission over black backgrounds).
  if (bevel_shadow_strength > 0.001 && dist_in < 22.0) {
    let light_facing = dot(dir, -light_dir);
    let shadow_shift = max(6.0 * light_facing, 0.0);
    let penumbra = 2.0 * shadow_shift;
    let lead = select(1.0, smoothstep(0.0, penumbra, dist_in), penumbra > 0.001);
    let fall = 1.0 - smoothstep(0.0, 16.0, dist_in - shadow_shift);
    let wrapped_dir = mix(1.0, smoothstep(0.0, 1.0, light_facing * 0.5 + 0.5), 0.5);
    let bevel_shadow = clamp(lead * fall * wrapped_dir * bevel_shadow_strength, 0.0, 1.0);
    rgb = max(rgb - max(transmitted, vec3f(0.0)) * (1.0 - edge_absorb) * bevel_shadow, vec3f(0.0));
  }

  // 3. Precision directional glint + 4x inward bleed glow (Apple CASDFGlassHighlightEffect + vibrantColorMatrix):
  //    glintTarget = rim.rgb * glintLuma + rgb * glintFaceGain + (rgb - luma) * glintVibrancy
  //    Regular pulls toward super-white with 2.85x face chroma; Clear amplifies its own face 3.58x + 2.34 white,
  //    producing the luminous rim halo when blurred colors pool near the silhouette in dark mode.
  if (uniforms.rim_shine > 0.001) {
    let g_luma = uniforms.glint_params.x;
    let g_face_gain = uniforms.glint_params.y;
    let g_vibrancy = uniforms.glint_params.z;

    if (uniforms.rim_mode > 0.5) {
      let facing = abs(dir.y);
      if (facing > 0.001 && dist_in < 8.0) {
        let line = clamp(1.0 - dist_in / 1.4, 0.0, 1.0);
        let bleed = 0.24 * clamp(1.0 - dist_in / 6.0, 0.0, 1.0);
        let glint = clamp(uniforms.rim_shine * 0.42 * pow(facing, 2.5) * (line + bleed), 0.0, 0.72);
        let cur_l = dot(rgb, luma_w);
        let glint_target = uniforms.rim.rgb * g_luma + rgb * g_face_gain + (rgb - vec3f(cur_l)) * g_vibrancy;
        rgb = clamp(mix(rgb, glint_target, glint), vec3f(0.0), vec3f(1.0));
      }
    } else if (dist_in < 7.5) {
      let axis_align = 1.0 - tangency;
      let glint_w = 1.25;
      let is_clear_glint = g_face_gain > 1.0;
      let bleed_reach = select(4.0, 4.8, is_clear_glint);
      let bleed_amp = select(0.21, 0.27, is_clear_glint);
      let glint_profile =
        clamp(1.0 - dist_in / glint_w, 0.0, 1.0) +
        bleed_amp * clamp(1.0 - dist_in / (glint_w * bleed_reach), 0.0, 1.0);
      let eff_align = select(axis_align, mix(0.12, 1.0, axis_align), is_clear_glint);
      let glint_gain = select(0.42, 0.44, is_clear_glint);
      // Continuous rim floor: subtle silver edge on dark regular glass; crisp bright edge on clear glass
      // (dark adds a soft 5.5pt halo; light keeps a tight 1.3pt bright white rim without washing out inner blur).
      // Light dense glass carries a crisp 1pt white hairline along its top and bottom edges, as native does.
      let regular_floor = select(
        0.84 * uniforms.dense * abs(dir.y) * (1.0 - smoothstep(0.8, 1.2, dist_in)),
        select(0.24 * clamp(1.0 - dist_in / 1.2, 0.0, 1.0), 0.0, is_clear_glint),
        uniforms.dark_mode > 0.5,
      );
      let clear_floor = select(
        0.0,
        select(
          0.22 * clamp(1.0 - dist_in / 1.3, 0.0, 1.0),
          0.11 * clamp(1.0 - dist_in / 1.3, 0.0, 1.0) + 0.03 * clamp(1.0 - dist_in / 5.5, 0.0, 1.0),
          uniforms.dark_mode > 0.5,
        ),
        is_clear_glint,
      );
      let rim_floor = max(regular_floor, clear_floor);
      let glint = clamp(max(uniforms.rim_shine * uniforms.glint_direction * glint_gain * eff_align * glint_profile, rim_floor), 0.0, 0.84);
      let cur_l = dot(rgb, luma_w);
      let glint_target = uniforms.rim.rgb * g_luma + rgb * g_face_gain + (rgb - vec3f(cur_l)) * g_vibrancy;
      rgb = clamp(mix(rgb, glint_target, glint), vec3f(0.0), vec3f(1.0));
    }
  }

  // Hue-preserving interactive press glow: L' = L^(1 / (1 + g)), keeping blacks black and hues vibrant.
  if (uniforms.glow > 0.001) {
    let gp = select(half_size, vec2f(uniforms.glow_x, uniforms.glow_y), uniforms.glow_x >= 0.0);
    let gr = clamp(max(size.x, size.y) * 0.72, 48.0, 220.0);
    let gd = (px - gp) / gr;
    let g = uniforms.glow * exp(-dot(gd, gd) * 1.8);
    let cur_l = max(dot(rgb, luma_w), 0.0001);
    let lifted_l = pow(cur_l, 1.0 / (1.0 + g));
    rgb = clamp(rgb * (lifted_l / cur_l), vec3f(0.0), vec3f(1.0));
    rgb = mix(rgb, vec3f(1.0, 1.0, 1.0), clamp(g * mix(0.14, 0.08, uniforms.dark_mode), 0.0, 0.26));
  }

  return vec4f(rgb, 1.0);
}
`;

export type SurfaceHostProps = {
  ios?: { backdropMaterial?: BackdropMaterial };
  macos?: { backdrop?: MacOsBackdrop };
  windows?: { backdrop?: WindowsBackdrop };
};

export type SurfaceRender = {
  /** Whether a translucent backdrop (native, WGSL shader, or CSS blur) is active on this surface. */
  translucent: boolean;
  /** Whether child surfaces should treat this layer as a nested translucent surface. */
  setsInsideTranslucent?: boolean;
  /** Effective named material preset, or `"none"` when solid. */
  material: Material;
  /** Active rendering backend chosen for this surface. */
  path: MaterialPath;
  /** View style carrying corner curve, shadow, specular sheen and native glass / CSS backdrop filter. */
  style: ViewStyle;
  /** Optional press feedback style for interactive CSS surfaces (mirrors WGSL press glow). */
  activeStyle?: ViewStyle;
  /**
   * Optional rounded clipping wrapper + masked backdrop layer for pure CSS surfaces on Apple platforms: macOS/iOS
   * `maskImage` overrides layer corner clipping when placed directly on the host view, so the masked `backdropFilter`
   * renders inside an isolated `overflow: "hidden"` rounded child while the host keeps its border radius & shadow.
   */
  cssBackdropClipStyle?: ViewStyle;
  cssBackdropStyle?: ViewStyle;
  /** Small blur stacked over `cssBackdropStyle` inside the same clip (dense `glass` only). */
  cssBackdropCoreStyle?: ViewStyle;
  /** Optional additive `plus-lighter` specular sheen film for pure CSS glass surfaces (skipped on Windows/terminals). */
  cssSheenOverlayStyle?: ViewStyle;
  /** Platform-specific native backdrop props (`ios`, `macos`, `windows`), kept opaque to component files. */
  hostProps?: SurfaceHostProps;
  /** Pass 1 horizontal pre-blur mounted beneath Pass 2 when `blur >= 3.5pt` (never on `glass` / `glass-clear`). */
  shaderPreBlur?: {
    source: string;
    uniforms: Record<string, number>;
    renderScale?: number;
  };
  /** Uniforms for `<Shader>` when `path === "shader"` (Pass 2 vertical Gaussian + refraction + face transfer + glint). */
  shaderUniforms?: Record<string, ShaderUniform>;
  /** Render resolution scale for `<Shader>` (`0.5` for soft large-blur materials without fine refraction/grain). */
  shaderRenderScale?: number;
};

const readPx = (name: string, fallback: number): number => {
  const n = Number.parseFloat(String(token(name as Parameters<typeof token>[0])));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

/** Resolves a `Surface` radius preset to its numeric corner radius in points for WGSL SDF alignment. */
export function surfaceCornerRadius(radius: "none" | "control" | "container" | "modal"): number {
  if (radius === "none") return 0;
  if (radius === "control") return readPx("radius-control", 8);
  if (radius === "modal") return readPx("dialog-radius", 16);
  return readPx("card-radius", 12);
}

function pickAppearance<T>(val: AppearanceValue<T> | undefined, mode: "light" | "dark"): T | undefined {
  if (val === undefined) return undefined;
  if (typeof val === "object" && val !== null && ("light" in val || "dark" in val)) {
    return val[mode];
  }
  return val as T;
}

function layerPaint(layer: Layer, mode: "light" | "dark"): { shadow?: string; border?: string; material: Material } {
  const settings = currentLayers()[layer];
  return {
    material: settings?.material ?? "none",
    shadow: pickAppearance(settings?.shadow, mode),
    border: resolvePaint(pickAppearance(settings?.border, mode)),
  };
}

/**
 * Resolves the active theme's native desktop window backdrop (`"window"` -> Windows 11 Mica, `"sidebar"` -> macOS
 * Sidebar Vibrancy, `"none"` -> opaque).
 */
export function windowBackdrop(): WindowBackdrop {
  return currentWindowBackdrop();
}

/** Convenience prop bag for NSH `<Window {...windowProps()}>` driven by the active theme. */
export function windowProps(): { backdrop: WindowBackdrop } {
  return { backdrop: windowBackdrop() };
}

export type PopupChromeProps = {
  translucent: boolean;
  popupStyle: ViewStyle;
  popupStartingStyle?: ViewStyle;
  popupEndingStyle?: ViewStyle;
  scrimStyle: ViewStyle;
  popupMacos?: { backdrop?: MacOsBackdrop };
  popupWindows?: { backdrop?: WindowsBackdrop };
};

/**
 * Native popup / flyout surface material, elevation shadow, and entrance/exit choreography driven by
 * `resolveSurface()`.
 */
export function popupChromeProps(slot: "popover" | "menu" = "popover", nested?: boolean): PopupChromeProps {
  const mode = modeKey();
  const paint = layerPaint("float", mode);
  const surface = resolveSurface({ layer: "float", host: "popup", slot, nested });
  const mot = currentMotion();
  const enter = mot.popupEnter;
  const spring = mot[enter.spring ?? "smooth"];
  const motionMode = effectiveMotionMode();
  const transition: ViewStyle =
    motionMode === "none"
      ? { transitionProperty: "none", transitionDuration: 0 }
      : motionMode === "reduced"
        ? { transitionProperty: "opacity", transitionDuration: 120, transitionTimingFunction: "ease-out" }
        : {
            transitionProperty: "opacity, transform",
            transitionTimingFunction: `spring(${spring[0]}, ${spring[1]})` as ViewStyle["transitionTimingFunction"],
          };
  const startTransform = [
    ...(enter.scale !== undefined ? [{ scale: enter.scale }] : []),
    ...(enter.y !== undefined ? [{ translateY: enter.y }] : []),
  ];
  const endTransform = [
    ...(enter.scale !== undefined ? [{ scale: Math.min(1, enter.scale + 0.02) }] : []),
    ...(enter.y !== undefined ? [{ translateY: Math.round(enter.y / 2) }] : []),
  ];
  return {
    translucent: surface.translucent,
    popupStyle: {
      ...surface.style,
      ...(surface.translucent ? {} : paint.border !== undefined ? { borderColor: paint.border } : {}),
      ...transition,
    },
    popupStartingStyle:
      motionMode === "none"
        ? undefined
        : motionMode === "reduced"
          ? { opacity: 0 }
          : { opacity: 0, ...(startTransform.length ? { transform: startTransform } : {}) },
    popupEndingStyle:
      motionMode === "none"
        ? undefined
        : motionMode === "reduced"
          ? { opacity: 0 }
          : { opacity: 0, ...(endTransform.length ? { transform: endTransform } : {}) },
    scrimStyle: { backgroundColor: currentControls().scrimColor },
    popupMacos: surface.hostProps?.macos,
    popupWindows: surface.hostProps?.windows,
  };
}

export type TooltipChromeProps = {
  translucent: boolean;
  style: ViewStyle;
  startingStyle?: ViewStyle;
  endingStyle?: ViewStyle;
  hostProps?: SurfaceHostProps;
};

/**
 * Tooltip bubble chrome & entrance/exit motion driven by `resolveSurface()`, `controls.tooltipShadow` and
 * `motion.tooltipDuration`.
 */
export function tooltipChromeProps(nested?: boolean): TooltipChromeProps {
  const mode = modeKey();
  const ctl = currentControls();
  const inverse = ctl.tooltipSurface === "inverse";
  const paint = layerPaint("float", mode);
  const surface = resolveSurface({
    layer: "float",
    host: "popup",
    slot: "tooltip",
    material: inverse ? false : undefined,
    nested,
  });
  const shadow = ctl.tooltipShadow?.[mode] ?? paint.shadow;
  const duration = currentMotion().tooltipDuration;
  const motionMode = effectiveMotionMode();
  const transition: ViewStyle =
    motionMode === "none"
      ? { transitionProperty: "none", transitionDuration: 0 }
      : motionMode === "reduced"
        ? { transitionProperty: "opacity", transitionDuration: 120, transitionTimingFunction: "ease-out" }
        : {
            transitionProperty: "opacity, transform",
            transitionDuration: duration,
            transitionTimingFunction: "ease-out",
          };
  const sheen = surface.translucent ? materialSheen(mode === "dark", surface.material) : undefined;
  return {
    translucent: surface.translucent,
    style: {
      ...surface.style,
      ...(inverse
        ? { borderColor: "transparent" }
        : !surface.translucent && paint.border !== undefined
          ? { borderColor: paint.border }
          : {}),
      ...(shadow || sheen ? { boxShadow: combineShadow(sheen, shadow) } : {}),
      ...transition,
    },
    startingStyle:
      motionMode === "none"
        ? undefined
        : motionMode === "reduced"
          ? { opacity: 0 }
          : { opacity: 0, transform: [{ scale: 0.95 }] },
    endingStyle:
      motionMode === "none"
        ? undefined
        : motionMode === "reduced"
          ? { opacity: 0 }
          : { opacity: 0, transform: [{ scale: 0.96 }] },
    hostProps: surface.hostProps,
  };
}

export type ModalChromeProps = {
  translucent: boolean;
  scrimStyle: ViewStyle;
  panelStyle: ViewStyle;
  hostProps?: SurfaceHostProps;
  enterFrom: { scale: number; y: number; spring: "smooth" | "snappy" | "bouncy" };
};

/**
 * Centered modal Dialog chrome & entrance physics driven by `resolveSurface()`, `controls.scrimColor`, and
 * `motion.dialogEnter`.
 */
export function modalChromeProps(nested?: boolean): ModalChromeProps {
  const mode = modeKey();
  const ctl = currentControls();
  const paint = layerPaint("modal", mode);
  const surface = resolveSurface({
    layer: "modal",
    host: "view",
    slot: "sheet",
    allowShader: false,
    nested,
  });
  const enter = currentMotion().dialogEnter;
  return {
    translucent: surface.translucent,
    scrimStyle: { backgroundColor: ctl.scrimColor },
    panelStyle: {
      ...surface.style,
      ...(!surface.translucent && paint.border !== undefined ? { borderColor: paint.border } : {}),
    },
    hostProps: surface.hostProps,
    enterFrom: {
      scale: enter.scale ?? 0.96,
      y: enter.y ?? 6,
      spring: enter.spring ?? "smooth",
    },
  };
}

export type SheetChromeProps = {
  translucent: boolean;
  scrimStyle: ViewStyle;
  panelStyle: ViewStyle;
  hostProps?: SurfaceHostProps;
};

/**
 * How many points an edge-anchored overlay must clear for a hidden desktop title bar: `top` and `bottom` clear the
 * bar's height whenever present; `left` and `right` clear it only when the window controls (macOS traffic lights on the
 * left, Windows/Linux caption buttons on the right) sit on that side. Always 0 off desktops, with a system title bar,
 * in fullscreen, or in terminals.
 */
export function titleBarInset(edge: "top" | "bottom" | "left" | "right"): number {
  const bar = titleBar();
  const height = bar.height > 0 ? bar.height : 0;
  if (height === 0) return 0;
  if (edge === "left") return bar.left > 0 ? height : 0;
  if (edge === "right") return bar.right > 0 ? height : 0;
  return height;
}

/** Edge-docked Sheet panel chrome driven by `resolveSurface()`, `controls.sheetRadius`, and `controls.scrimColor`. */
export function sheetChromeProps(side: "bottom" | "top" | "left" | "right", nested?: boolean): SheetChromeProps {
  const mode = modeKey();
  const ctl = currentControls();
  const paint = layerPaint("modal", mode);
  const surface = resolveSurface({
    layer: "modal",
    host: "view",
    slot: "sheet",
    allowShader: false,
    nested,
  });
  const r = ctl.sheetRadius;
  const barInset = titleBarInset(side);
  const corners: ViewStyle =
    side === "bottom"
      ? { borderTopLeftRadius: r, borderTopRightRadius: r, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }
      : side === "top"
        ? { borderBottomLeftRadius: r, borderBottomRightRadius: r, borderTopLeftRadius: 0, borderTopRightRadius: 0 }
        : side === "right"
          ? {
              borderTopLeftRadius: r,
              borderBottomLeftRadius: r,
              borderTopRightRadius: barInset > 0 ? r : 0,
              borderBottomRightRadius: 0,
            }
          : {
              borderTopRightRadius: r,
              borderBottomRightRadius: r,
              borderTopLeftRadius: barInset > 0 ? r : 0,
              borderBottomLeftRadius: 0,
            };

  return {
    translucent: surface.translucent,
    scrimStyle: { backgroundColor: ctl.scrimColor },
    panelStyle: {
      ...surface.style,
      ...corners,
      ...(!surface.translucent && paint.border !== undefined ? { borderColor: paint.border } : {}),
    },
    hostProps: surface.hostProps,
  };
}

export type ToastChromeProps = {
  translucent: boolean;
  style: ViewStyle;
  hostProps?: SurfaceHostProps;
};

/** Floating Toast notification chrome & spring entrance/exit driven by `resolveSurface()` and `motion.smooth`. */
export function toastChromeProps(nested?: boolean): ToastChromeProps {
  const mode = modeKey();
  const paint = layerPaint("float", mode);
  const surface = resolveSurface({
    layer: "float",
    host: "view",
    slot: "toast",
    allowShader: false,
    nested,
  });
  return {
    translucent: surface.translucent,
    style: {
      ...surface.style,
      ...(!surface.translucent && paint.border !== undefined ? { borderColor: paint.border } : {}),
      ...springMotion("smooth", "opacity, transform"),
    },
    hostProps: surface.hostProps,
  };
}

function materialSpec(preset: MaterialPreset): MaterialSpec {
  const base = MATERIAL_REGISTRY[preset];
  const override = currentControls().materials?.[preset];
  return override ? { ...base, ...override } : base;
}

/** Multi-layer optical sheen read from theme data (`controls.glassSheen`). */
function materialSheen(dark: boolean, preset: Material): string | undefined {
  if (preset === "none") return undefined;
  const tier = preset === "glass-clear" ? currentControls().glassSheen?.clear : currentControls().glassSheen?.regular;
  return dark ? tier?.dark : tier?.light;
}

function combineShadow(sheen: string | undefined, drop: string | undefined): string | undefined {
  if (sheen && drop) return `${sheen}, ${drop}`;
  return sheen ?? drop;
}

/**
 * Resolves how a `Surface` or built-in overlay on `layer` paints its backdrop, sheen, corner curve and shadow on the
 * current host, mapping a named `MaterialPreset` across Native, WGSL shader, CSS blur, or solid fallback.
 */
export function resolveSurface(options: ResolveSurfaceOptions): SurfaceRender {
  const {
    layer,
    material: materialProp,
    defaultTint,
    host = "view",
    slot,
    cornerRadius = 12,
    interactive = false,
    elevation = true,
  } = options;
  const allowShader = options.allowShader ?? host === "view";
  const mode = modeKey();
  const dark = mode === "dark";
  const paint = layerPaint(layer, mode);
  const nested = options.nested ?? InsideTranslucent()();
  const dropShadow = elevation ? paint.shadow : undefined;

  const baseStyle: ViewStyle = {
    minWidth: 0,
    borderCurve: cornerCurve(),
    ...(dropShadow ? { boxShadow: dropShadow } : {}),
  };

  if (nested || !isMaterialEnabled()) {
    return { translucent: false, setsInsideTranslucent: false, material: "none", path: "solid", style: baseStyle };
  }

  const normalized = normalizeMaterialProp(materialProp, paint.material, preferredMaterialClarity());
  if (normalized.preset === "none") {
    return { translucent: false, setsInsideTranslucent: false, material: "none", path: "solid", style: baseStyle };
  }

  const preset: MaterialPreset = normalized.preset;
  const effectiveIntensity = normalized.intensity ?? preferredMaterialIntensity();
  const effectiveBackend = normalized.backend ?? preferredMaterialBackend();
  const spec = applyMaterialOptics(
    resolveMaterialIntensity(materialSpec(preset), effectiveIntensity),
    normalized.optics,
    normalized.clarity,
  );
  const sat = dark ? spec.darkSat : spec.lightSat;
  const sheen = materialSheen(dark, preset);
  const path = resolveMaterialPath(
    preset,
    {
      os: platform.os,
      version: platform.version,
      idiom: platform.idiom,
      shaders: shadersAvailable(),
      contrastHigh: isContrastHigh(),
    },
    { backend: effectiveBackend, allowShader, hostKind: host, spec },
  );

  if (path === "solid") {
    return { translucent: false, setsInsideTranslucent: false, material: "none", path: "solid", style: baseStyle };
  }

  const tintOverride = normalized.tint !== undefined ? normalized.tint : defaultTint;
  const rawTint = readColor("glass-tint");
  // `spec.tintScale` directly expresses target light-mode veil opacity (`0..0.94`); dark mode uses 0.74x for deeper translucency.
  const targetVeilAlpha = dark ? Math.min(0.84, spec.tintScale * 0.74) : spec.tintScale;
  const tunedTint = setColorAlpha(rawTint, targetVeilAlpha);
  const effectiveTint: string | undefined =
    tintOverride === null ? undefined : (tintOverride ?? (preset === "glass-clear" ? undefined : tunedTint));
  // Native Liquid Glass (`glass-clear` / `glass`) already includes Apple's own material frost & system slider response;
  // avoid double-tinting them by default, reserving light incremental `glassTintColor` for denser presets (`mist` /
  // `frosted`) or explicit semantic tint overrides.
  const nativeGlassDelta = preset === "mist" ? 0.18 : preset === "frosted" ? 0.36 : 0;
  const nativeGlassTint: string | undefined =
    tintOverride === null
      ? undefined
      : (tintOverride ??
        (nativeGlassDelta > 0 ? setColorAlpha(rawTint, dark ? nativeGlassDelta * 0.74 : nativeGlassDelta) : undefined));
  // Subtle white balance lift on airy clear glass only; frosted regular glass stays neutral so it keeps tactile gray body.
  const lightGain = !dark
    ? 1.0 + 0.045 * Math.max(0, 1 - spec.tintScale / 0.38) * Math.max(0, 1 - spec.blur / 14)
    : spec.darkGain;
  const effectiveGain = lightGain * spec.dim;
  const cssTransfer = resolveGlassTransfer(preset, dark, effectiveIntensity, normalized.clarity);
  const cssMaterial = resolveCssMaterialStyle(platform.os, spec, dark, effectiveIntensity, cssTransfer.dense);
  // Soft borderless float shadow for light Liquid Glass (matches native `glassEffect` with crisp subtle edge depth).
  const glassFloatShadow =
    elevation && !dark && spec.nativeGlass !== "none"
      ? "0 6px 18px oklch(0 0 0 / 0.085), 0 1.5px 4px oklch(0 0 0 / 0.055)"
      : dropShadow;
  const pressGlowLayer = dark
    ? "radial-gradient(circle at 50% 50%, oklch(1 0 0 / 0.18), oklch(1 0 0 / 0.05) 58%, oklch(1 0 0 / 0))"
    : "radial-gradient(circle at 50% 50%, oklch(1 0 0 / 0.28), oklch(1 0 0 / 0.08) 58%, oklch(1 0 0 / 0))";
  const pressRimLift = dark ? "inset 0 0 0 1px oklch(1 0 0 / 0.22)" : "inset 0 0 0 1px oklch(1 0 0 / 0.38)";
  const allowSwell = effectiveMotionMode() === "full";

  if (path === "native") {
    const usesLiquidGlass =
      spec.nativeGlass !== "none" && supportsNativeGlass({ os: platform.os, version: platform.version });
    if (usesLiquidGlass) {
      const effect =
        spec.nativeGlass === "clear"
          ? interactive
            ? "clear interactive"
            : "clear"
          : interactive
            ? "regular interactive"
            : "regular";
      // Never emit `macos.backdrop` alongside `glassEffect`: on macOS an explicit backdrop overrides glassEffect.
      // Omit `glassTintColor` (pass `undefined`, never a transparent color) when untinted so OS default is restored.
      return {
        translucent: true,
        material: preset,
        path: "native",
        style: {
          ...baseStyle,
          glassEffect: effect,
          glassTintColor: nativeGlassTint,
          backdropFilter: cssMaterial.backdropFilter,
        },
      };
    }

    // Semantic OS backdrop (`macos.backdrop` NSVisualEffectView, `ios.backdropMaterial` UIBlurEffect, or Windows blur).
    // On iOS, a subtle direction-hint backgroundColor ensures UIBlurEffect selects the active light/dark variant even
    // when app appearance differs from the system setting.
    const nativeShadow = combineShadow(sheen, dropShadow);
    const nativeActiveStyle: ViewStyle | undefined = interactive
      ? {
          ...(allowSwell ? { transform: [{ scale: 1.03 }] } : {}),
          backgroundImage: pressGlowLayer,
          boxShadow: combineShadow(sheen ? `${pressRimLift}, ${sheen}` : pressRimLift, dropShadow),
        }
      : undefined;
    const iosTintHint = effectiveTint ? scaleColorAlpha(effectiveTint, 0.14) : scaleColorAlpha(rawTint, 0.06);
    return {
      translucent: true,
      material: preset,
      path: "native",
      hostProps: resolvePlatformBackdrop(platform.os, spec, host, slot),
      style: {
        ...baseStyle,
        ...(interactive ? springMotion("snappy", "transform") : {}),
        ...(nativeShadow ? { boxShadow: nativeShadow } : {}),
        ...(platform.os === "ios"
          ? { backdropFilter: `blur(${spec.iosBlurRadius}px)`, backgroundColor: iosTintHint }
          : {}),
        ...(platform.os === "windows" ? { backgroundColor: effectiveTint ?? tunedTint } : {}),
      },
      activeStyle: nativeActiveStyle,
    };
  }

  if (path === "shader") {
    const softLowRes = spec.blur >= 24 && spec.refract === 0 && spec.noise === 0;
    const kernel = resolveBlurKernel(preset, spec.blur, effectiveIntensity);
    // `glass` / `glass-clear` always blur in one pass, because their sharp core needs the untouched backdrop. Keeping that
    // up to 100% also avoids mounting the pre-blur mid-drag, when a frame without it would show vertical streaks.
    const onePass = kernel.sharpWeight > 0 || (kernel.sharpSigma > 0 && spec.blur >= 3.5);
    const useTwoPass = !onePass && spec.blur >= 3.5;
    const transfer = resolveGlassTransfer(preset, dark, effectiveIntensity, normalized.clarity);
    const hasExplicitTint = tintOverride !== undefined && tintOverride !== null;
    const shaderTint = tintOverride === null ? setColorAlpha(rawTint, 0) : (tintOverride ?? tunedTint);
    const shaderTintScale = tintOverride === null ? 0 : 1;
    const shaderShadow =
      glassFloatShadow ??
      (elevation
        ? dark
          ? "0 8px 24px oklch(0 0 0 / 0.34)"
          : "0 6px 18px oklch(0 0 0 / 0.085), 0 1.5px 4px oklch(0 0 0 / 0.055)"
        : undefined);
    const [emR, emG, emB] = transfer.emissionRgb;
    return {
      translucent: true,
      material: preset,
      path: "shader",
      style: {
        ...baseStyle,
        ...(shaderShadow ? { boxShadow: shaderShadow } : {}),
      },
      shaderRenderScale: softLowRes ? 0.5 : 1,
      ...(useTwoPass
        ? {
            shaderPreBlur: {
              source: SURFACE_HBLUR_WGSL,
              uniforms: { sigma: kernel.wideSigma, corner_r: cornerRadius },
              renderScale: softLowRes ? 0.5 : 1,
            },
          }
        : {}),
      shaderUniforms: {
        tint: shaderTint,
        rim: readColor("glass-rim"),
        emission: [emR, emG, emB, transfer.enabled ? 1 : 0],
        transfer: [transfer.transmittance, transfer.lumaLift, transfer.chromaGain, hasExplicitTint ? 1 : 0],
        glint_params: [
          transfer.glintLuminance,
          transfer.glintFaceGain,
          transfer.glintVibrancy,
          transfer.contourStrength,
        ],
        contour_cfg: [transfer.contourDirectionality, transfer.bevelShadowStrength],
        kernel: [kernel.sharpSigma, kernel.sharpWeight, kernel.wideSigma, onePass ? 2 : useTwoPass ? 1 : 0],
        dense: transfer.dense,
        fold: transfer.fold,
        blur: spec.blur,
        saturate: sat,
        tint_scale: shaderTintScale,
        bevel: spec.bevel,
        refract: spec.refract,
        dispersion: spec.dispersion,
        rim_mode: spec.rimMode === "along" ? 1 : 0,
        rim_shine: spec.rimShine,
        glint_direction: transfer.glintDirection,
        inner_shade: spec.innerShade,
        noise: spec.noise,
        luminosity: spec.luminosity,
        gain: effectiveGain,
        corner_r: cornerRadius,
        dark_mode: dark ? 1 : 0,
        glow: 0,
        glow_x: -1,
        glow_y: -1,
      },
    };
  }

  // Pure cross-platform CSS backdrop backend: never attaches `macos.backdrop` / `ios.backdropMaterial` so NSH runs the
  // exact `backdropFilter` (+ isolated rounded solid-alpha `maskImage` on iOS/macOS to strip Apple vibrancy tint).
  const canAdditiveOverlay = platform.os !== "windows" && platform.idiom !== "terminal" && !isContrastHigh();
  const isClearCss = spec.nativeGlass === "clear";
  // Align CSS base fill with Apple's strictly neutral (zero-chroma) emission/transmittance model so CSS glass never
  // forces a cool-blue cast over warm backgrounds and lets the blurred backdrop provide all ambient hue naturally:
  // - Clear: mostly an additive film (the CSS form of the shader's emission), so backdrop colors stay luminous instead of
  //   graying under white alpha; hosts without `plus-lighter` fall back to a 15% white veil in dark appearance.
  // - Dark regular: deep neutral charcoal (`oklch(0.28..0.482 0 0 / 0.36..0.44)`) + crisp additive reflection at 50%.
  // - Light regular: pure white veil (`oklch(0.99..1 0 0 / 0.50..0.53)`) + light additive lift at 50%.
  // - `glass` (`dense`): denser fill fitted to the native face at 0%, 50% and 100%, no additive lift.
  // The two regular ranges above are for `mist` / `frosted`.
  const baseS = materialIntensityFactor(effectiveIntensity);
  const clearEase = baseS ** 1.8;
  const clearMidBump = 4 * baseS * (1 - baseS);
  // `1` at 0% intensity, `0` from 50% up: carries the values fitted to the native 0% captures.
  const airy = Math.max(0, 1 - 2 * baseS);
  // `0` up to 50% intensity, `1` at 100%: carries the values fitted to the native 100% captures.
  const toDense = Math.max(0, 2 * baseS - 1);
  const regularS =
    preset === "mist" ? Math.max(0, baseS - 0.12) : preset === "frosted" ? Math.min(1, baseS + 0.28) : baseS;
  const regularMidBump = 4 * regularS * (1 - regularS);
  // On macOS, `backdropFilter` applies blur only (not brightness), so `glass-clear` (dark `0.11`; light `0.11` at 0%,
  // `~0.08` at 50%, `0.09` at 100%) and the `mist` / `frosted` midpoint (`0.042` dark / `0.028` light via
  // `regularMidBump`) use a real `plus-lighter` additive reflection film for pure luminous glass clarity instead of muddy
  // opaque gray alpha.
  const surfaceWhiteLiftAlpha =
    canAdditiveOverlay && spec.dim >= 0.95
      ? isClearCss
        ? dark
          ? tintOverride === undefined
            ? 0.11
            : 0
          : Math.round((0.03 + 0.06 * clearEase + 0.035 * clearMidBump + 0.08 * airy) * 1000) / 1000
        : !isClearCss && cssTransfer.enabled
          ? Math.round((dark ? 0.042 : 0.028) * regularMidBump * (1 - cssTransfer.dense) * 1000) / 1000
          : 0
      : 0;
  const darkRegularAlpha = Math.round(((preset === "frosted" ? 0.52 : 0.44) - 0.08 * regularMidBump) * 1000) / 1000;
  const darkRegularL = Math.round((0.482 + (0.33 - 0.482) * regularS - 0.126 * regularMidBump) * 1000) / 1000;
  const lightRegularL = Math.round((0.99 + 0.01 * regularMidBump) * 1000) / 1000;
  const lightRegularAlpha = Math.round((0.53 + (0.5 - 0.53) * regularS - 0.015 * regularMidBump) * 1000) / 1000;
  const frostFill = dark ? [darkRegularL, darkRegularAlpha] : [lightRegularL, lightRegularAlpha];
  // `glass` matches the native face instead: one alpha has to mute luminance and keep chroma, so it sits between.
  const glassFill = dark
    ? [captured(baseS, 0.485, 0.525, 0.36), captured(baseS, 0.57, 0.48, 0.61)]
    : [captured(baseS, 0.99, 0.985, 0.985), captured(baseS, 0.6, 0.64, 0.715)];
  const [fillL, fillAlpha] = cssTransfer.dense > 0 ? glassFill : frostFill;
  const regularFill = `oklch(${fillL} 0 0 / ${fillAlpha})`;
  // Toward 0% the additive film also takes over the light veil, which would gray the clear face.
  const lightClearVeil =
    0.16 * (1 - clearEase) - 0.054 * clearMidBump - (surfaceWhiteLiftAlpha > 0 ? 0.16 * airy : 0) + 0.1 * toDense;
  const lightClearAlpha = Math.max(0, Math.round(lightClearVeil * 1000) / 1000);
  // The additive film replaces the dark veil wherever it is available, so backdrop colors stay saturated.
  const darkClearAlpha = surfaceWhiteLiftAlpha > 0 ? captured(baseS, 0.015, 0.015, 0.15) : 0.15;
  const darkClearL = surfaceWhiteLiftAlpha > 0 ? captured(baseS, 1, 1, 0.36) : 1;
  const cssBaseTint =
    tintOverride === null
      ? undefined
      : (tintOverride ??
        (isClearCss
          ? dark
            ? `oklch(${darkClearL} 0 0 / ${darkClearAlpha})`
            : lightClearAlpha > 0
              ? `oklch(1 0 0 / ${lightClearAlpha})`
              : undefined
          : cssTransfer.enabled
            ? regularFill
            : dark
              ? `oklch(0.3 0 0 / ${Math.round(Math.min(0.72, 0.24 + spec.tintScale * 0.48) * 1000) / 1000})`
              : tunedTint));

  const cornerStyle: ViewStyle = {
    ...(cornerRadius > 0 ? { borderRadius: cornerRadius } : {}),
    borderCurve: cornerCurve(),
  };
  const separateMaskedBackdrop = Boolean(cssMaterial.maskImage);
  const useAdditiveSheen = canAdditiveOverlay && (spec.rimShine >= 0.4 || surfaceWhiteLiftAlpha > 0);
  // Render specular sheen + inner white rim ABOVE `cssBackdropClipStyle` so the masked backdrop child never occludes
  // the glass highlight edge (preventing dark-mode CSS edges from looking like black shadow outlines).
  const cssSheenOverlayStyle: ViewStyle | undefined =
    useAdditiveSheen || separateMaskedBackdrop
      ? {
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          pointerEvents: "none",
          ...cornerStyle,
          ...(surfaceWhiteLiftAlpha > 0 ? { backgroundColor: `oklch(1 0 0 / ${surfaceWhiteLiftAlpha})` } : {}),
          backgroundImage: cssMaterial.backgroundImage,
          ...(separateMaskedBackdrop ? { boxShadow: cssMaterial.rimShadow } : {}),
          ...(useAdditiveSheen ? { mixBlendMode: "plus-lighter" } : {}),
        }
      : undefined;

  const cssBackdropClipStyle: ViewStyle | undefined = separateMaskedBackdrop
    ? {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        overflow: "hidden",
        pointerEvents: "none",
        ...cornerStyle,
      }
    : undefined;
  const cssBackdropStyle: ViewStyle | undefined = separateMaskedBackdrop
    ? {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        pointerEvents: "none",
        backdropFilter: cssMaterial.backdropFilter,
        maskImage: cssMaterial.maskImage,
      }
    : undefined;

  const cssBackdropCoreStyle: ViewStyle | undefined = cssMaterial.coreFilter
    ? {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        pointerEvents: "none",
        backdropFilter: cssMaterial.coreFilter,
        maskImage: cssMaterial.coreMaskImage,
      }
    : undefined;

  const cssElevationShadow = elevation ? (dropShadow ?? cssMaterial.outerShadow) : undefined;
  const hostBoxShadow = separateMaskedBackdrop
    ? cssElevationShadow
    : combineShadow(cssMaterial.rimShadow, cssElevationShadow);
  const activeStyle: ViewStyle | undefined = interactive
    ? {
        ...(allowSwell ? { transform: [{ scale: 1.03 }] } : {}),
        backgroundImage: `${pressGlowLayer}, ${cssMaterial.backgroundImage}`,
        boxShadow: combineShadow(
          separateMaskedBackdrop ? pressRimLift : `${pressRimLift}, ${cssMaterial.rimShadow}`,
          cssElevationShadow,
        ),
      }
    : undefined;

  return {
    translucent: true,
    material: preset,
    path: "css",
    style: {
      ...baseStyle,
      ...(interactive ? springMotion("snappy", "transform") : {}),
      ...(hostBoxShadow ? { boxShadow: hostBoxShadow } : { boxShadow: undefined }),
      ...(cssBaseTint ? { backgroundColor: cssBaseTint } : {}),
      ...(cssSheenOverlayStyle ? {} : { backgroundImage: cssMaterial.backgroundImage }),
      ...(separateMaskedBackdrop ? {} : { backdropFilter: cssMaterial.backdropFilter }),
    },
    activeStyle,
    cssBackdropClipStyle,
    cssBackdropStyle,
    cssBackdropCoreStyle,
    cssSheenOverlayStyle,
  };
}

export type ResolveControlMaterialOptions = {
  /** Component's `material?: MaterialProp`. Returns `null` when undefined, `false`, or `"none"`. */
  material: MaterialProp | undefined;
  /** Semantic accent tint derived for filled interactive roles when no explicit `tint` is passed. */
  tone?: "neutral" | "primary" | "destructive";
  /** Corner radius in points for WGSL SDF & Apple CSS clipping alignment. */
  cornerRadius?: number;
  /** Enable press-reactive interactive glass response (default `true` for interactive controls). */
  interactive?: boolean;
  /** Allow WGSL `<Shader>` backend (set false after an `onError` GPU pipeline refusal). */
  allowShader?: boolean;
};

/**
 * Shared optical material resolver for interactive controls (`Button`, `IconButton`, and future material-enabled
 * atoms): derives subtle semantic OKLCH glass tints for `primary`/`destructive` intents while honoring global
 * `Preferences.material`, High Contrast, and Reduce Transparency fallbacks.
 */
export function resolveControlMaterial(options: ResolveControlMaterialOptions): SurfaceRender | null {
  const { material, tone = "neutral", cornerRadius = 8, interactive = true, allowShader = true } = options;
  if (material === undefined || material === false || material === "none") return null;
  const dark = modeKey() === "dark";
  const defaultTint =
    tone === "primary"
      ? setColorAlpha(readColor("primary"), dark ? 0.42 : 0.32)
      : tone === "destructive"
        ? setColorAlpha(readColor("destructive"), dark ? 0.42 : 0.32)
        : undefined;
  const render = resolveSurface({
    layer: "float",
    material,
    defaultTint,
    cornerRadius,
    interactive,
    elevation: false,
    nested: false,
    allowShader,
  });
  return render.translucent ? render : null;
}

export type ResolveProgressiveBlurOptions = {
  edge?: ProgressiveBlurEdge;
  radius?: number;
  scrollView?: ViewRef;
  scrim?: boolean;
};

export type ProgressiveBlurHostProps = {
  ios?: { scrollEdgeElement?: ScrollEdgeElement };
};

export type ProgressiveBlurBand = {
  readonly id: string;
  readonly style: ViewStyle;
};

export type ProgressiveBlurRender = {
  layers: readonly ProgressiveBlurBand[];
  scrimStyle?: ViewStyle;
  hostProps?: ProgressiveBlurHostProps;
};

const PROGRESSIVE_DIR: Record<ProgressiveBlurEdge, string> = {
  top: "to top",
  bottom: "to bottom",
  left: "to left",
  right: "to right",
};

const FULL_BLEED_OVERLAY: ViewStyle = {
  position: "absolute",
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  pointerEvents: "none",
};

/**
 * Resolves a NSH progressive blur stack (`docs/styling/#progressive-blur`):
 *
 * - On iOS 26+ when `scrollView` is provided for `"top"` / `"bottom"`, delegates to native `ios.scrollEdgeElement`.
 * - On platforms supporting `backdropFilter` (iOS, macOS, Android 12+, Windows, Web), returns 5 doubling-radius
 *   `backdropFilter` + OKLCH `maskImage` bands plus an optional subtle theme-tinted scrim gradient.
 * - On Linux, GPUI, Increase Contrast, or terminals, degrades cleanly to an opaque-edge OKLCH theme scrim so foreground
 *   labels stay legible.
 */
export function resolveProgressiveBlur(options: ResolveProgressiveBlurOptions = {}): ProgressiveBlurRender {
  const edge = options.edge ?? "top";
  const radius = options.radius ?? 20;
  const wantScrim = options.scrim ?? true;
  const dir = PROGRESSIVE_DIR[edge];
  const baseBg = readColor("layer-base-bg");
  const mode = modeKey();
  const dark = mode === "dark";

  if (platform.idiom === "terminal" || isContrastHigh()) {
    return {
      layers: [],
      scrimStyle: {
        ...FULL_BLEED_OVERLAY,
        backgroundImage: `linear-gradient(${dir}, ${scaleColorAlpha(baseBg, 0)} 0%, ${baseBg} 85%)`,
      },
    };
  }

  const iosMajor = Number.parseInt(platform.version, 10) || 0;
  if (platform.os === "ios" && iosMajor >= 26 && options.scrollView && (edge === "top" || edge === "bottom")) {
    return {
      layers: [],
      hostProps: { ios: { scrollEdgeElement: { scrollView: options.scrollView, edge } } },
    };
  }

  const canBlur = supportsCssBlur({ os: platform.os, version: platform.version });
  if (!canBlur) {
    return {
      layers: [],
      scrimStyle: {
        ...FULL_BLEED_OVERLAY,
        backgroundImage: `linear-gradient(${dir}, ${scaleColorAlpha(baseBg, 0)} 0%, ${scaleColorAlpha(baseBg, 0.88)} 92%)`,
      },
    };
  }

  const layers: ProgressiveBlurBand[] = resolveProgressiveBlurLayers(edge, radius, PROGRESSIVE_BLUR_LAYERS).map(
    (band) => ({
      id: band.id,
      style: {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        pointerEvents: "none",
        backdropFilter: band.backdropFilter,
        maskImage: band.maskImage,
      },
    }),
  );

  const scrimStyle: ViewStyle | undefined = wantScrim
    ? {
        ...FULL_BLEED_OVERLAY,
        backgroundImage: `linear-gradient(${dir}, ${scaleColorAlpha(baseBg, 0)} 0%, ${scaleColorAlpha(baseBg, dark ? 0.56 : 0.48)} 100%)`,
      }
    : undefined;

  return { layers, scrimStyle };
}

/**
 * Returns Apple-style Vibrancy `mixBlendMode` (`"plus-darker"` in light mode, `"plus-lighter"` in dark mode) for
 * secondary chrome (`Separator`, muted `Text`) resting inside an active translucent surface. Skipped on terminals,
 * Increase Contrast, and Windows (where `mixBlendMode` ancestors suppress `windows.backdrop: blur`).
 */
export function vibrancyBlendStyle(insideTranslucent: boolean): ViewStyle | undefined {
  if (!insideTranslucent || isContrastHigh() || platform.idiom === "terminal" || platform.os === "windows") {
    return undefined;
  }
  return { mixBlendMode: modeKey() === "dark" ? "plus-lighter" : "plus-darker" };
}

/**
 * Returns a `ViewStyle` carrying an OKLCH linear-gradient `maskImage` that smoothly fades overflowing content at its
 * edges (for horizontal tab/chip strips, breadcrumbs, or scrollable panes). Safe no-op on terminals and GPUI.
 */
export function edgeFadeMask(options?: EdgeFadeOptions): ViewStyle {
  if (platform.idiom === "terminal") return {};
  return { maskImage: resolveEdgeFadeMask(options) };
}
