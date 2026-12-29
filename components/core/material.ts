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
  DERIVED_MATERIAL_RECIPES,
  type EdgeFadeOptions,
  type EnterPreset,
  glassVeil,
  isBaseMaterial,
  type Layer,
  type Material,
  MATERIAL_REGISTRY,
  materialIntensityFactor,
  type MaterialPath,
  type MaterialPreset,
  type MaterialSpec,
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
  withBlur,
} from "../../theme";
import { formatOklch, mix, parseColor, toOklch } from "../../theme/color";
import { captured, seeThrough } from "../../theme/material";
import {
  type ControlInteractionProps,
  cornerCurve,
  filledEdgeOpacity,
  glassFills,
  modeKey,
  readColor,
  resolvePaint,
  scaleColorAlpha,
  setColorAlpha,
} from "./faces";
import { calmTransition, glassSwell, springMotion } from "./motion";
import {
  currentControls,
  currentLayers,
  currentMotion,
  currentWindowBackdrop,
  effectiveMotionMode,
  isContrastHigh,
  type MaterialPreferences,
  preferredMaterialBackend,
  preferredMaterialIntensity,
  type WindowMaterial,
  windowMaterialBackdrop,
} from "./theme";

export {
  type EdgeFadeOptions,
  BASE_MATERIALS,
  type BaseMaterial,
  DERIVED_MATERIALS,
  type DerivedMaterial,
  MATERIAL_INTENSITIES,
  MATERIAL_INTENSITY_FACTOR,
  MATERIAL_PRESETS,
  MATERIAL_REGISTRY,
  type Material,
  type MaterialBackend,
  type MaterialIntensity,
  materialIntensityFactor,
  type MaterialPath,
  type MaterialPreset,
  type MaterialSpec,
  PROGRESSIVE_BLUR_LAYERS,
  type ProgressiveBlurEdge,
  resolveCssBlurRadius,
  resolveMaterialIntensity,
  type SurfaceHost,
  type MaterialIntensityValue,
  type SurfaceSlot,
} from "../../theme";

/**
 * Reactive accessor propagated by active translucent layers; nested surfaces read it inside `computed` and degrade to
 * solid.
 */
export const InsideTranslucent = context<() => boolean>(() => false);

/** What a `MaterialScope` sets for the parts inside it; what it leaves out follows `Preferences.material`. */
export type ScopedMaterial = Partial<MaterialPreferences>;

/** The settings of the nearest `MaterialScope`, read in the component body. Empty outside one and inside overlays. */
export const MaterialScopeContext = context<() => ScopedMaterial>(() => ({}));

/** The settings a part is drawn with: those of its scope, then the app's. */
function materialSettings(scope: ScopedMaterial | undefined): MaterialPreferences {
  return {
    intensity: scope?.intensity ?? preferredMaterialIntensity(),
    backend: scope?.backend ?? preferredMaterialBackend(),
  };
}

/** What draws a blur radius of its own, which native glass does not take: CSS, or WGSL where CSS cannot blur. */
function ownBlurBackend(backend: MaterialPreferences["backend"]): MaterialPreferences["backend"] {
  return backend === "css" || backend === "shader" ? backend : supportsCssBlur(platform) ? "css" : "shader";
}

/** Options bag accepted by `resolveSurface()`. */
type ResolveSurfaceOptions = {
  /** Which stacking layer this surface belongs to. */
  layer: Layer;
  /** A named material, or `"none"` for solid (default: the theme's material for the layer). */
  material?: Material;
  /** The settings of the `MaterialScope` around it. Dialog, Sheet, Toast and Tooltip pass none: they follow the app. */
  scope?: ScopedMaterial;
  /**
   * How much of what lies behind is covered, `0..1`: a layer of the material's own color at that opacity takes the
   * place of the material's own veil. A `fill` brings its own opacity.
   */
  cover?: number;
  /** Blur radius in points. The system's materials have no such setting, so ui draws the material itself. */
  blur?: number;
  /**
   * Color of a control that is filled, as a `primary` or `destructive` button is (decision 0015): solid in the middle
   * and thinner at the edge, over the material.
   */
  fill?: string;
  /**
   * The surface is a groove that something slides in, not a pane: `fill` over a blur, flat up to the edge. The bright
   * edge of glass would take a different part of the gap around a plate on each side.
   */
  groove?: boolean;
  /** The host takes a style but no platform props, so a system material could not reach it. */
  styleOnly?: boolean;
  /**
   * The host is a single view without room for ui's blur, sheen or shader layers inside (default: a popup). CSS then
   * blurs on that view itself. Its look draws the edge line, so the material adds no rim of its own; on system glass,
   * which brings an edge, that line goes away.
   */
  singleView?: boolean;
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
  /** Allow resolving to the WGSL `<Shader>` backend (defaults to `true`, except on a `singleView`). */
  allowShader?: boolean;
};

/**
 * Unified cross-platform WGSL material Uber-Shader (decision 0010):
 *
 * One compiled GPU pipeline drives every named view-level material (`MATERIAL_PRESETS`) purely via uniforms,
 * eliminating pipeline-rebuild flashes when switching themes or materials:
 *
 * - True-corner rounded-box SDF (`corner_r`) + finite-difference edge normals (`∇sdf`) and 3D bevel height field
 * - Quarter-circle bezel lens: inward sampling by `refract * (1 - sqrt((2 - x) * x))` within `bevel` of the edge, 1:1
 *   inside; `glass` bends its long edges a little further
 * - Dual Gaussian on `glass` / `glass-clear`: sharp core + wide diffuse layer (`resolveBlurKernel`); the other presets
 *   use the wide layer alone from 3.5 pt up. Always one pass: iOS leaves other shaders out of `sample_backdrop`
 * - Edge chromatic RGB wavelength dispersion (`dispersion`) with 5-tap spectral blend on clear glass
 * - Adaptive Golden-Angle Vogel disk Gaussian blur with per-pixel Interleaved Gradient Noise rotation (zero ringing)
 * - Fluent-style luminosity flattening (`luminosity`), saturation lift (`saturate`), HUD dimming (`dim`), and fine
 *   film-grain noise (`noise`) for Acrylic & view-level Mica over in-app wallpapers
 * - IOS 26 45-degree diagonal dual-edge specular rim (`rim_shine`, softened 0.55x + subtle outer anchor in dark mode)
 * - Hue-preserving interactive press glow (`L' = L^(1/(1+glow))`) radiating from the pointer contact point
 */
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
  // Opacity of a control's fill at its very edge; 0 where nothing fills the glass.
  fill_edge: f32,
  blur: f32,
  saturate: f32,
  bevel: f32,
  refract: f32,
  dispersion: f32,
  rim_mode: f32,
  rim_shine: f32,
  glint_direction: f32,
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
  let ground = dot(diffuse.rgb, luma_w) / max(diffuse.a, 0.0001);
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
    return vec4f(center.rgb * center.a, center.a);
  }
  let taps = select(24, 16, radius <= 2.2);
  let f_taps = f32(taps);
  var accum_rgb = center.rgb * center.rgb * center.a;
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
      accum_rgb += (s.rgb * s.rgb) * (s.a * w);
      accum_a += s.a * w;
      total_w += w;
    }
  }
  let coverage = accum_a / max(total_w, 0.0001);
  return vec4f(sqrt(max(accum_rgb / max(accum_a, 0.0001), vec3f(0.0))) * coverage, coverage);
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
  if (uniforms.kernel.w > 0.5) {
    bg = sample_dual(base_uv, mix(base_uv, uv, uniforms.dense), inv, size, half_size, corner_r);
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

  // The backdrop picture is transparent where a scroll view clips it: on the web a surface below the fold, or one that
  // scrolls in before its next frame. Color the part it covers and leave the rest see-through, never black. Blur at the
  // very edge of the picture still finds half its taps, so anything in sight counts as covered.
  let coverage = clamp(bg.a * 2.0, 0.0, 1.0);
  bg = vec4f(bg.rgb / max(bg.a, 0.0001), coverage);
  var transmission = 1.0;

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
    transmitted = (vec3f(lifted_y * trans_t) + (bg.rgb - vec3f(bg_luma)) * chroma_gain) * coverage;
    transmission = trans_t;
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
      // The fill of a control (decision 0015) is solid under the label and thins toward the edge, where the glass shows.
      let thin = clamp(1.0 - dist_in / max(min_side * 0.2, 3.0), 0.0, 1.0);
      let fill_a = mix(1.0, uniforms.fill_edge, thin * thin);
      let tint_a = select(clamp(uniforms.tint.a, 0.0, 0.85), fill_a * uniforms.tint.a, uniforms.fill_edge > 0.0);
      rgb = mix(rgb, uniforms.tint.rgb, tint_a);
      transmitted *= (1.0 - tint_a);
      transmission *= (1.0 - tint_a);
    }
  } else {
    // Materials without a glass face: Fluent luminosity flattening + HUD dimming + theme veil.
    let raw_gained = clamp(bg.rgb * max(uniforms.gain, 0.1), vec3f(0.0), vec3f(1.0));
    let luma = dot(raw_gained, luma_w);
    var color = clamp(mix(vec3f(luma), raw_gained, uniforms.saturate), vec3f(0.0), vec3f(1.0));
    if (uniforms.luminosity > 0.001) {
      let target_luma = dot(uniforms.tint.rgb, luma_w);
      let blended_luma = mix(luma, target_luma, clamp(uniforms.luminosity, 0.0, 1.0));
      color = clamp(color + vec3f(blended_luma - luma), vec3f(0.0), vec3f(1.0));
    }
    let backdrop = color * coverage;
    let base_tint_a = clamp(uniforms.tint.a, 0.0, 0.94);
    let dark_tint = mix(uniforms.tint.rgb, vec3f(0.23, 0.23, 0.23), 0.45);
    let eff_tint = select(uniforms.tint.rgb, dark_tint, uniforms.dark_mode > 0.5);
    transmission = 1.0 - base_tint_a;
    transmitted = backdrop * transmission;
    rgb = mix(backdrop, eff_tint, base_tint_a);
  }

  // Ultra-fine 1-physical-pixel micro-frost grain (aligned to 2x Retina pixels with restrained amplitude).
  if (uniforms.noise > 0.0001) {
    let dark_frost_fade = select(1.0, 0.32 * (1.0 - smoothstep(8.0, 18.0, radius) * 0.65), uniforms.dark_mode > 0.5);
    let grain_amp = uniforms.noise * dark_frost_fade;
    let grain = (hash_noise(px * 2.0 + vec2f(17.3, 31.7)) - 0.52) * grain_amp;
    rgb = clamp(rgb + vec3f(grain), vec3f(0.0), vec3f(1.0));
  }

  let light_dir = vec2f(-0.70710678, -0.70710678);

  // Orthogonal dark contour, transmitted-only inner bevel shadow, and Apple super-SDR chromatic glint + 4x bleed:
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
      // Light dense glass carries a crisp 1pt white hairline along its top and bottom edges, as native does. Against the
      // color of a fill the same line would glare.
      let hairline = select(0.84, 0.22, uniforms.fill_edge > 0.0);
      let regular_floor = select(
        hairline * uniforms.dense * abs(dir.y) * (1.0 - smoothstep(0.8, 1.2, dist_in)),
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

  // rgb already holds only the covered light, so it is premultiplied; NSH takes straight alpha.
  let alpha = clamp(max(1.0 - (1.0 - coverage) * transmission, max(rgb.r, max(rgb.g, rgb.b))), 0.0001, 1.0);
  return vec4f(rgb / alpha, alpha);
}
`;

type SurfaceHostProps = {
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
  /** Whether `fill` is painted over the material, so that text on it takes the foreground of that color. */
  filled?: boolean;
  /** Active rendering backend chosen for this surface. */
  path: MaterialPath;
  /** View style carrying corner curve, shadow, specular sheen and native glass / CSS backdrop filter. */
  style: ViewStyle;
  /** A control under the pointer (`resolveControlMaterial`). */
  hoverStyle?: ViewStyle;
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
  /** Uniforms for `<Shader>` when `path === "shader"` (Pass 2 vertical Gaussian + refraction + face transfer + glint). */
  shaderUniforms?: Record<string, ShaderUniform>;
  /** The fill to show until the shader has drawn its first frame, which can take seconds on some Windows drivers. */
  shaderPlaceholder?: string;
};

const readPx = (name: string, fallback: number): number => {
  const n = Number.parseFloat(String(token(name as Parameters<typeof token>[0])));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

/** Resolves a radius preset to its numeric corner radius in points for WGSL SDF alignment. */
export function surfaceCornerRadius(radius: "none" | "control" | "container" | "modal"): number {
  if (radius === "none") return 0;
  if (radius === "control") return readPx("radius", 8);
  if (radius === "modal") return readPx("radius-modal", 16);
  return readPx("radius-container", 12);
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
    material: settings.material[mode],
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

/**
 * Prop bag for NSH `<Window {...windowProps()}>`: the active theme's backdrop, or the system's own material behind the
 * whole window when `material` names one (on Windows 11 the real Mica and Acrylic).
 */
export function windowProps(material?: WindowMaterial): { backdrop: WindowBackdrop } {
  return { backdrop: material ? windowMaterialBackdrop(material) : windowBackdrop() };
}

export type PopupChromeProps = {
  translucent: boolean;
  /** The settings the popup is drawn with, for the `OverlayMaterial` around its content. */
  scope: ScopedMaterial;
  popupStyle: ViewStyle;
  popupStartingStyle?: ViewStyle;
  popupEndingStyle?: ViewStyle;
  scrimStyle: ViewStyle;
  popupMacos?: { backdrop?: MacOsBackdrop };
  popupWindows?: { backdrop?: WindowsBackdrop };
};

/**
 * What a popup grows from and what it leaves to. It leaves half as far as it came, so closing reads as the quicker of
 * the two. With less motion it only fades, and with none it does neither.
 */
function enterStates(enter: EnterPreset): { starting?: ViewStyle; ending?: ViewStyle } {
  const mode = effectiveMotionMode();
  if (mode === "none") return {};
  if (mode === "reduced") return { starting: { opacity: 0 }, ending: { opacity: 0 } };
  const { scale = 1, y = 0 } = enter;
  const away = (part: number): ViewStyle => ({
    opacity: 0,
    transform: [{ scale: 1 + (scale - 1) * part }, { translateY: y * part }],
  });
  return { starting: away(1), ending: away(0.5) };
}

/**
 * Native popup / flyout surface material, elevation shadow, and entrance/exit choreography driven by
 * `resolveSurface()`. Components get it from `createPopupChrome()`, which reads the settings around them.
 */
export function popupChromeProps(
  slot: "popover" | "menu",
  options: { scope: ScopedMaterial; nested: boolean },
): PopupChromeProps {
  const mode = modeKey();
  const paint = layerPaint("float", mode);
  const surface = resolveSurface({ layer: "float", host: "popup", slot, ...options });
  const line = surface.translucent ? undefined : paint.border;
  const { starting, ending } = enterStates(currentMotion().popupEnter);
  return {
    translucent: surface.translucent,
    scope: options.scope,
    popupStyle: {
      ...surface.style,
      ...(line === undefined ? {} : { borderColor: line }),
      ...springMotion("smooth", "opacity, transform"),
    },
    popupStartingStyle: starting,
    popupEndingStyle: ending,
    scrimStyle: { backgroundColor: currentControls().scrimColor },
    popupMacos: surface.hostProps?.macos,
    popupWindows: surface.hostProps?.windows,
  };
}

type TooltipChromeProps = {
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
    material: inverse ? "none" : undefined,
    nested,
  });
  const shadow = ctl.tooltipShadow?.[mode] ?? paint.shadow;
  const { popupEnter, tooltipDuration } = currentMotion();
  // A tooltip opens on any side of its owner, so it grows in place.
  const { starting, ending } = enterStates({ scale: popupEnter.scale });
  const transition: ViewStyle = calmTransition("opacity") ?? {
    transitionProperty: "opacity, transform",
    transitionDuration: tooltipDuration,
    transitionTimingFunction: "ease-out",
  };
  return {
    translucent: surface.translucent,
    style: {
      ...surface.style,
      ...(inverse
        ? { borderColor: "transparent" }
        : !surface.translucent && paint.border !== undefined
          ? { borderColor: paint.border }
          : {}),
      ...(shadow ? { boxShadow: shadow } : {}),
      ...transition,
    },
    startingStyle: starting,
    endingStyle: ending,
    hostProps: surface.hostProps,
  };
}

type ModalChromeProps = {
  translucent: boolean;
  scrimStyle: ViewStyle;
  panelStyle: ViewStyle;
  hostProps?: SurfaceHostProps;
  enterFrom: Required<EnterPreset>;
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
    singleView: true,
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
      scale: enter.scale ?? 1,
      y: enter.y ?? 0,
    },
  };
}

type SheetChromeProps = {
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

/** Edge-docked Sheet panel chrome driven by `resolveSurface()`, the dialog radius, and `controls.scrimColor`. */
export function sheetChromeProps(side: "bottom" | "top" | "left" | "right", nested?: boolean): SheetChromeProps {
  const mode = modeKey();
  const ctl = currentControls();
  const paint = layerPaint("modal", mode);
  const surface = resolveSurface({
    layer: "modal",
    host: "view",
    slot: "sheet",
    // NSH's Sheet passes no platform props to its panel
    styleOnly: true,
    singleView: true,
    nested,
  });
  const r = surfaceCornerRadius("modal");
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

type ToastChromeProps = {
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
    singleView: true,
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

/** The fill of a control where no shader draws it: solid in the middle, thinning toward the long edges as WGSL does. */
function fillPaint(color: string): { backgroundColor: string; backgroundImage: string } {
  const [edge, near] = [scaleColorAlpha(color, 0), scaleColorAlpha(color, 0.75)];
  return {
    backgroundColor: scaleColorAlpha(color, filledEdgeOpacity()),
    backgroundImage: `linear-gradient(to bottom, ${edge} 0%, ${near} 9%, ${color} 20%, ${color} 80%, ${near} 91%, ${edge} 100%)`,
  };
}

/** `fill` as dense as it is at `intensity`; its own alpha is what it has on `glass` at 50%. */
function seeThroughFill(fill: string, intensity: MaterialPreferences["intensity"]): string {
  return setColorAlpha(fill, 1 - seeThrough(1 - (parseColor(fill)?.a ?? 1), intensity));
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
 * Resolves how a `Bar`, `Card` or built-in overlay on `layer` paints its backdrop, sheen, corner curve and shadow on
 * the current host, mapping a named `MaterialPreset` across Native, WGSL shader, CSS blur, or solid fallback.
 */
export function resolveSurface(options: ResolveSurfaceOptions): SurfaceRender {
  const { layer, host = "view", slot, cornerRadius = 12, interactive = false, elevation = true } = options;
  const singleView = options.singleView ?? host === "popup";
  const allowShader = options.allowShader ?? !singleView;
  const mode = modeKey();
  const dark = mode === "dark";
  const paint = layerPaint(layer, mode);
  const nested = options.nested ?? InsideTranslucent()();
  const dropShadow = elevation ? paint.shadow : undefined;

  const baseStyle: ViewStyle = {
    minWidth: 0,
    borderCurve: cornerCurve(cornerRadius),
    ...(dropShadow ? { boxShadow: dropShadow } : {}),
  };

  if (nested) {
    return { translucent: false, setsInsideTranslucent: false, material: "none", path: "solid", style: baseStyle };
  }

  const { intensity, backend } = materialSettings(options.scope);
  const preset = options.material ?? paint.material;
  if (preset === "none") {
    return { translucent: false, setsInsideTranslucent: false, material: "none", path: "solid", style: baseStyle };
  }

  const recipe = isBaseMaterial(preset) ? undefined : DERIVED_MATERIAL_RECIPES[preset];
  const ownSpec = resolveMaterialIntensity(preset, materialSpec(preset), intensity);
  const spec = options.blur === undefined ? ownSpec : withBlur(ownSpec, options.blur);
  const sat = dark ? spec.darkSat : spec.lightSat;
  // A single view has the edge line of its look. A rim right inside it would read as a second edge.
  const sheen = singleView ? undefined : materialSheen(dark, preset);
  const { fill } = options;
  const filled = fill === undefined ? undefined : fillPaint(fill);
  const derivedFace = recipe?.face?.[mode];
  /** The layer of color that `cover` asks for, in the tone of the material or, on a base one, of the solid layer. */
  const wash =
    fill === undefined && options.cover !== undefined
      ? setColorAlpha(derivedFace?.cssFill ?? readColor(`layer-${layer}-bg`), clampCover(options.cover))
      : undefined;
  // A derived face draws the system material it copies. That material takes no fill, so a fill asks for glass instead.
  const systemMaterial = fill !== undefined || options.styleOnly ? undefined : derivedFace?.system;
  const drawsSystemMaterial =
    (platform.os === "macos" && systemMaterial?.macos !== undefined) ||
    (platform.os === "ios" && systemMaterial?.ios !== undefined);
  // Where macOS has no such material, a fill over the blur of another one holds the tone that tinted glass loses. CSS
  // stays first in a window (decision 0018), so this draws popups and an explicit `"native"`.
  const macosFill =
    platform.os !== "macos" || drawsSystemMaterial || fill !== undefined || options.styleOnly
      ? undefined
      : derivedFace?.macosFill;
  const path = resolveMaterialPath(
    preset,
    {
      os: platform.os,
      version: platform.version,
      idiom: platform.idiom,
      shaders: shadersAvailable(),
      contrastHigh: isContrastHigh(),
    },
    {
      // Native glass and WGSL always draw their edge, and native glass has no blur radius to set.
      backend: options.groove ? "css" : options.blur === undefined ? backend : ownBlurBackend(backend),
      allowShader,
      hostKind: host,
      spec,
      systemMaterial: drawsSystemMaterial,
    },
  );

  if (path === "solid") {
    return { translucent: false, setsInsideTranslucent: false, material: "none", path: "solid", style: baseStyle };
  }

  // One gray and one alpha for `glass` in CSS, fitted to the native face up to 50% and nearly solid at 100%.
  const faceS = materialIntensityFactor(intensity);
  const glassFill = dark
    ? [captured(faceS, 0.485, 0.525, 0.295), captured(faceS, 0.57, 0.48, 0.95)]
    : [captured(faceS, 0.99, 0.985, 0.98), captured(faceS, 0.6, 0.64, 0.95)];
  /** `color` in CSS as it looks in WGSL, which paints it over a glass face that turns solid (decision 0017). */
  const overDenseGlass = (color: string): string => {
    const share = 1 - seeThrough(1, intensity);
    const top = parseColor(color);
    if (faceS <= 0.5 || !top || top.a >= 1) return color;
    const alpha = top.a + share * (1 - top.a);
    const face = { ...parseColor(`oklch(${glassFill[0]} 0 0)`)!, a: 1 };
    const tone = mix({ ...top, a: 1 }, face, top.a / alpha, "srgb");
    return setColorAlpha(formatOklch(toOklch({ ...tone, a: 1 })), alpha);
  };

  if (options.groove) {
    return {
      translucent: true,
      material: preset,
      path,
      style: {
        ...baseStyle,
        ...(fill ? { backgroundColor: overDenseGlass(fill) } : {}),
        backdropFilter: `blur(${spec.blur}px) saturate(${sat})`,
      },
    };
  }

  const rawTint = readColor("glass-tint");
  // `spec.tintScale` directly expresses target light-mode veil opacity (`0..0.94`); dark mode uses 0.74x for deeper translucency.
  const targetVeilAlpha = dark ? Math.min(0.84, spec.tintScale * 0.74) : spec.tintScale;
  const tunedTint = setColorAlpha(rawTint, targetVeilAlpha);
  const effectiveTint = fill ?? (preset === "glass-clear" ? undefined : tunedTint);
  // Native Liquid Glass (`glass-clear` / `glass`) already includes Apple's own material frost & system slider response;
  // avoid double-tinting them by default. A derived face without a system material is that glass under a tint.
  const veil = glassVeil(intensity);
  /** The CSS fill of a derived face, as dense as its WGSL face at this intensity. */
  const derivedFill = derivedFace?.cssFill && seeThroughFill(derivedFace.cssFill, intensity);
  // A control's fill is painted over that glass instead: the system's tint turns gray in a window without focus.
  const nativeGlassTint: string | undefined =
    filled || wash || !derivedFace ? undefined : scaleColorAlpha(derivedFace.nativeTint, veil);
  // Subtle white balance lift on airy clear glass only; frosted regular glass stays neutral so it keeps tactile gray body.
  const lightGain = !dark
    ? 1.0 + 0.045 * Math.max(0, 1 - spec.tintScale / 0.38) * Math.max(0, 1 - spec.blur / 14)
    : spec.darkGain;
  const effectiveGain = lightGain * spec.dim;
  const transfer = resolveGlassTransfer(preset, dark, intensity);
  const cssMaterial = resolveCssMaterialStyle(platform.os, spec, dark, intensity, transfer.dense);
  // Soft borderless float shadow for light Liquid Glass (matches native `glassEffect` with crisp subtle edge depth).
  const glassFloatShadow =
    elevation && !dark && spec.nativeGlass !== "none"
      ? "0 6px 18px oklch(0 0 0 / 0.085), 0 1.5px 4px oklch(0 0 0 / 0.055)"
      : dropShadow;
  const pressGlowLayer = dark
    ? "radial-gradient(circle at 50% 50%, oklch(1 0 0 / 0.18), oklch(1 0 0 / 0.05) 58%, oklch(1 0 0 / 0))"
    : "radial-gradient(circle at 50% 50%, oklch(1 0 0 / 0.28), oklch(1 0 0 / 0.08) 58%, oklch(1 0 0 / 0))";
  const pressRimLift = dark ? "inset 0 0 0 1px oklch(1 0 0 / 0.22)" : "inset 0 0 0 1px oklch(1 0 0 / 0.38)";

  if (path === "native") {
    const usesLiquidGlass =
      !drawsSystemMaterial &&
      !macosFill &&
      spec.nativeGlass !== "none" &&
      supportsNativeGlass({ os: platform.os, version: platform.version });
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
        filled: filled !== undefined,
        path: "native",
        style: {
          ...baseStyle,
          glassEffect: effect,
          glassTintColor: nativeGlassTint,
          ...(singleView ? { borderWidth: 0 } : {}),
          ...(wash ? { backgroundColor: wash } : filled),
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
          ...glassSwell(),
          backgroundImage: filled ? `${pressGlowLayer}, ${filled.backgroundImage}` : pressGlowLayer,
          boxShadow: combineShadow(sheen ? `${pressRimLift}, ${sheen}` : pressRimLift, dropShadow),
        }
      : undefined;
    // Windows blurs behind a popup as its flyouts' Acrylic does and leaves the color to the popup's own background.
    const windowsFill = fill !== undefined || !derivedFill ? (effectiveTint ?? tunedTint) : derivedFill;
    const iosTintHint =
      effectiveTint && !drawsSystemMaterial ? scaleColorAlpha(effectiveTint, 0.14) : scaleColorAlpha(rawTint, 0.06);
    return {
      translucent: true,
      material: preset,
      filled: filled !== undefined,
      path: "native",
      hostProps: resolvePlatformBackdrop(
        platform.os,
        spec,
        host,
        slot,
        macosFill ? { macos: macosFill.material } : systemMaterial,
      ),
      style: {
        ...baseStyle,
        ...(interactive ? springMotion("snappy", "transform") : {}),
        ...(nativeShadow ? { boxShadow: nativeShadow } : {}),
        ...(platform.os === "ios"
          ? { backdropFilter: `blur(${spec.iosBlurRadius}px)`, backgroundColor: iosTintHint }
          : {}),
        ...(macosFill ? { backgroundColor: scaleColorAlpha(macosFill.fill, veil) } : {}),
        ...(platform.os === "windows" ? { backgroundColor: windowsFill } : {}),
        ...(wash ? { backgroundColor: wash } : filled),
      },
      activeStyle: nativeActiveStyle,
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
  // - Derived materials: the fill and the additive lift of their recipe, thinned and thickened with `glass`.
  // - `glass` (`dense`): denser fill fitted to the native face at 0% and 50%, nearly solid at 100% as in WGSL (decision
  //   0017), no additive lift.
  const baseS = materialIntensityFactor(intensity);
  const clearEase = baseS ** 1.8;
  const clearMidBump = 4 * baseS * (1 - baseS);
  // `1` at 0% intensity, `0` from 50% up: carries the values fitted to the native 0% captures.
  const airy = Math.max(0, 1 - 2 * baseS);
  // `0` up to 50% intensity, `1` at 100%: carries the values fitted to the native 100% captures.
  const toDense = Math.max(0, 2 * baseS - 1);
  // On macOS, `backdropFilter` applies blur only (not brightness), so `glass-clear` (dark `0.11`; light `0.11` at 0%,
  // `~0.08` at 50%, `0.09` at 100%) uses a real
  // `plus-lighter` additive reflection film for pure luminous glass clarity instead of muddy opaque gray alpha. A control's
  // own fill goes without it: the film would wash its gray out to the white of the page.
  const surfaceWhiteLiftAlpha =
    canAdditiveOverlay && spec.dim >= 0.95 && isClearCss
      ? dark
        ? (fill ?? wash) === undefined
          ? 0.11
          : 0
        : fill !== undefined
          ? 0
          : Math.round((0.03 + 0.06 * clearEase + 0.035 * clearMidBump + 0.08 * airy) * 1000) / 1000
      : 0;
  const regularFill = derivedFill ?? `oklch(${glassFill[0]} 0 0 / ${glassFill[1]})`;
  // Toward 0% the additive film also takes over the light veil, which would gray the clear face.
  const lightClearVeil =
    0.16 * (1 - clearEase) - 0.054 * clearMidBump - (surfaceWhiteLiftAlpha > 0 ? 0.16 * airy : 0) + 0.1 * toDense;
  const lightClearAlpha = Math.max(0, Math.round(lightClearVeil * 1000) / 1000);
  // The additive film replaces the dark veil wherever it is available, so backdrop colors stay saturated.
  const darkClearAlpha = surfaceWhiteLiftAlpha > 0 ? captured(baseS, 0.015, 0.015, 0.15) : 0.15;
  const darkClearL = surfaceWhiteLiftAlpha > 0 ? captured(baseS, 1, 1, 0.36) : 1;
  const painted = filled?.backgroundColor ?? wash;
  const cssBaseTint =
    (painted && overDenseGlass(painted)) ??
    (isClearCss
      ? dark
        ? `oklch(${darkClearL} 0 0 / ${darkClearAlpha})`
        : lightClearAlpha > 0
          ? `oklch(1 0 0 / ${lightClearAlpha})`
          : undefined
      : transfer.enabled
        ? regularFill
        : dark
          ? `oklch(0.3 0 0 / ${Math.round(Math.min(0.72, 0.24 + spec.tintScale * 0.48) * 1000) / 1000})`
          : tunedTint);

  if (path === "shader") {
    const kernel = resolveBlurKernel(preset, spec.blur, intensity);
    const gaussian = kernel.sharpWeight > 0 || spec.blur >= 3.5;
    // Under a wash lies bare glass instead of the material's own face, so that a low cover lets more through.
    const face = wash ? resolveGlassTransfer("glass", dark, intensity) : transfer;
    const shaderTint = fill ?? wash;
    // No shadow on iOS: `sample_backdrop` there pictures the whole window on the CPU each time anything moves, and every
    // `boxShadow` on screen is blurred again in each picture, which drops a scroll past a few cards to a few frames/s.
    const shaderShadow =
      platform.os === "ios"
        ? undefined
        : (glassFloatShadow ??
          (elevation
            ? dark
              ? "0 8px 24px oklch(0 0 0 / 0.34)"
              : "0 6px 18px oklch(0 0 0 / 0.085), 0 1.5px 4px oklch(0 0 0 / 0.055)"
            : undefined));
    const [emR, emG, emB] = face.emissionRgb;
    return {
      translucent: true,
      material: preset,
      filled: filled !== undefined,
      path: "shader",
      style: { ...baseStyle, boxShadow: shaderShadow },
      ...(cssBaseTint ? { shaderPlaceholder: cssBaseTint } : {}),
      shaderUniforms: {
        tint: shaderTint ?? tunedTint,
        rim: readColor("glass-rim"),
        emission: [emR, emG, emB, face.enabled ? 1 : 0],
        transfer: [face.transmittance, face.lumaLift, face.chromaGain, shaderTint ? 1 : 0],
        glint_params: [face.glintLuminance, face.glintFaceGain, face.glintVibrancy, face.contourStrength],
        contour_cfg: [face.contourDirectionality, face.bevelShadowStrength],
        kernel: [kernel.sharpSigma, kernel.sharpWeight, kernel.wideSigma, gaussian ? 1 : 0],
        dense: face.dense,
        fold: face.fold,
        fill_edge: filled ? filledEdgeOpacity() : wash ? 1 : 0,
        blur: spec.blur,
        saturate: sat,
        bevel: spec.bevel,
        refract: spec.refract,
        dispersion: spec.dispersion,
        rim_mode: spec.rimMode === "along" ? 1 : 0,
        rim_shine: spec.rimShine,
        glint_direction: face.glintDirection,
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

  const cornerStyle: ViewStyle = {
    ...(cornerRadius > 0 ? { borderRadius: cornerRadius } : {}),
    borderCurve: cornerCurve(cornerRadius),
  };
  const separateMaskedBackdrop = !singleView && Boolean(cssMaterial.maskImage);
  const useAdditiveSheen = !singleView && canAdditiveOverlay && (spec.rimShine >= 0.4 || surfaceWhiteLiftAlpha > 0);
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
  /** What the host view paints under its content; the sheen lies in an overlay above it where there is one. */
  const hostImages = [cssSheenOverlayStyle ? undefined : cssMaterial.backgroundImage, filled?.backgroundImage]
    .filter(Boolean)
    .join(", ");
  const hostBoxShadow =
    singleView || separateMaskedBackdrop
      ? cssElevationShadow
      : combineShadow(cssMaterial.rimShadow, cssElevationShadow);
  const activeStyle: ViewStyle | undefined = interactive
    ? {
        ...glassSwell(),
        backgroundImage: [pressGlowLayer, cssMaterial.backgroundImage, filled?.backgroundImage]
          .filter(Boolean)
          .join(", "),
        boxShadow: combineShadow(
          separateMaskedBackdrop ? pressRimLift : `${pressRimLift}, ${cssMaterial.rimShadow}`,
          cssElevationShadow,
        ),
      }
    : undefined;

  return {
    translucent: true,
    material: preset,
    filled: filled !== undefined,
    path: "css",
    style: {
      ...baseStyle,
      ...(interactive ? springMotion("snappy", "transform") : {}),
      ...(hostBoxShadow ? { boxShadow: hostBoxShadow } : { boxShadow: undefined }),
      ...(cssBaseTint ? { backgroundColor: cssBaseTint } : {}),
      ...(hostImages ? { backgroundImage: hostImages } : {}),
      ...(separateMaskedBackdrop ? {} : { backdropFilter: cssMaterial.backdropFilter }),
    },
    activeStyle,
    cssBackdropClipStyle,
    cssBackdropStyle,
    cssBackdropCoreStyle,
    cssSheenOverlayStyle,
  };
}

type StatusTone = "accent" | "info" | "success" | "warning";

export type ControlTone = "neutral" | "field" | "track" | "selected" | "primary" | "destructive" | StatusTone | "error";

export type ResolveControlMaterialOptions = {
  /** The settings of the `MaterialScope` around it. */
  scope?: ScopedMaterial;
  /** The control's own `cover`: the opacity of its fill. A selected one stays solid. */
  cover?: number;
  /** The control has no surface of its own (`ghost`, read-only, a plain line), so it takes no material. */
  bare?: boolean;
  /**
   * What fills the glass: `neutral`, `field` and `track` take the theme's thin gray of that name, `selected` a solid
   * surface that stands out from it, a role its color, and a status its subtle one.
   */
  tone?: ControlTone;
  /** A `field` with a wrong value, whose line is `destructive`. */
  invalid?: boolean;
  /** Corner radius in points for WGSL SDF & Apple CSS clipping alignment. */
  cornerRadius?: number;
  /** The control reacts to the pointer (default `true`): not when it is disabled, and not a track or a badge. */
  interactive?: boolean;
  /** Whether the control sits inside a translucent material, where it draws solid. */
  nested: boolean;
  /** Allow WGSL `<Shader>` backend (set false after an `onError` GPU pipeline refusal). */
  allowShader?: boolean;
};

/** `color` made opaque in the tone it has over the opaque `layer`, so that no picture behind can hide it. */
function laidOver(color: string, layer: string): string {
  const [top, bottom] = [parseColor(color), parseColor(layer)];
  // Mixed as the renderer lays one over the other, in sRGB.
  return top && bottom ? formatOklch(toOklch(mix({ ...top, a: 1 }, bottom, top.a, "srgb"))) : layer;
}

const overCard = (name: string) => laidOver(readColor(name), readColor("card"));

/** A translucent color made opaque over the page (light) or over a card (dark). */
const onPage = (color: string) => laidOver(color, readColor(modeKey() === "dark" ? "card" : "background"));

const clampCover = (cover: number) => Math.min(1, Math.max(0, cover));

/** What fills the glass of a control, at the opacity of `cover` where one is given. */
function controlFill(tone: ControlTone, cover: number | undefined): string {
  const fills = glassFills();
  const status = cover ?? fills.status ?? 1;
  switch (tone) {
    case "neutral":
    case "field":
    case "track": {
      const own = resolvePaint(fills[tone]) ?? readColor("card");
      return cover === undefined ? own : setColorAlpha(onPage(own), cover);
    }
    case "primary":
    case "destructive":
      return cover === undefined ? readColor(tone) : setColorAlpha(readColor(tone), cover);
    case "selected":
      // On top of the gray it has when not selected, so that it always stands out further from the page.
      return laidOver(readColor("selection"), onPage(resolvePaint(fills.neutral) ?? readColor("card")));
    case "accent":
      return setColorAlpha(overCard("selection"), status);
    case "error":
      return setColorAlpha(overCard("destructive-subtle"), status);
    case "info":
    case "success":
    case "warning":
      return setColorAlpha(overCard(`${tone}-subtle`), status);
  }
}

/** The line around a field on glass: the theme's own if it has one, and always one around a wrong value. */
function fieldLine(invalid: boolean): ViewStyle {
  const color = invalid ? readColor("destructive") : resolvePaint(glassFills().fieldLine);
  return color ? { borderWidth: readPx("stroke-control", 1), borderColor: color } : {};
}

/**
 * What the pointer does to a control on glass. Hover lays a thin veil of the label's color over the fill, which deepens
 * a gray and lightens a dark one. Pressing makes the glass light up and swell (`activeStyle` of the surface), except on
 * a field, which never scales: its veil gets denser. WGSL paints over the host view, so it draws no veil and only
 * swells.
 */
function pointerStates(render: SurfaceRender, tone: ControlTone): Pick<SurfaceRender, "hoverStyle" | "activeStyle"> {
  if (render.path === "shader") return tone === "field" ? {} : { activeStyle: glassSwell() };
  if (tone === "selected") return {};
  const role = tone === "primary" || tone === "destructive";
  const label = readColor(role ? `${tone}-foreground` : "foreground");
  const veiled = (alpha: number): ViewStyle => {
    const veil = setColorAlpha(label, alpha);
    const under = render.style.backgroundImage;
    const image = `linear-gradient(to bottom, ${veil}, ${veil})`;
    return { backgroundImage: typeof under === "string" ? `${image}, ${under}` : image };
  };
  return {
    hoverStyle: veiled(role ? 0.12 : 0.05),
    ...(tone === "field" ? { activeStyle: veiled(0.09) } : {}),
  };
}

/**
 * Resolves the glass of a control. `null` means that it draws the theme's own fill: it is `bare`, sits inside a
 * translucent material, the theme draws no glass controls (`controls.material`), contrast is high or the host has no
 * materials.
 */
export function resolveControlMaterial(options: ResolveControlMaterialOptions): SurfaceRender | null {
  const {
    scope,
    bare,
    tone = "neutral",
    invalid = false,
    cornerRadius = 8,
    interactive = true,
    nested,
    allowShader = true,
  } = options;
  if (bare || nested || currentControls().material === "none") return null;
  const cover = options.cover === undefined ? undefined : clampCover(options.cover);
  const render = resolveSurface({
    layer: "float",
    material: "glass",
    scope,
    fill: controlFill(tone, cover),
    groove: tone === "track",
    cornerRadius,
    // A field never scales on press.
    interactive: interactive && tone !== "field",
    elevation: false,
    nested,
    allowShader,
  });
  if (!render.translucent) return null;
  const states = interactive ? pointerStates(render, tone) : {};
  const line = tone === "field" ? fieldLine(invalid) : {};
  // `filled` puts the label in the color that goes with the role; the others have none.
  const filled = tone === "primary" || tone === "destructive" ? render.filled : false;
  return { ...render, ...states, filled, style: { ...render.style, ...line } };
}

/** Tokens that fill a control without a material. */
export type QuietFillToken =
  | "card"
  | "muted"
  | "secondary"
  | "accent"
  | "accent-active"
  | "selection"
  | "info-subtle"
  | "success-subtle"
  | "warning-subtle"
  | "destructive-subtle";

export type OwnFillOptions = {
  /** What the control is filled with now; none for a bare control or one in the color of its role. */
  fill?: QuietFillToken;
  /** Its fill changes under the pointer: `accent` on hover, `accent-active` when pressed. */
  interactive?: boolean;
  /** The theme's own style for it, whose backgrounds go before the tokens. */
  state?: ControlInteractionProps;
};

/** Opacity of a frosted fill: dense enough for its label over any picture, thin enough to take on what lies behind. */
const FROSTED_FILL_ALPHA = 0.7;
const FROSTED_FILL_BLUR = "blur(24px) saturate(140%)";

/** A translucent fill made denser, in the color it has over the page (light) or over a card (dark); else undefined. */
function denser(fill: string, alpha: number): string | undefined {
  const [top, layer] = [parseColor(fill), parseColor(readColor(modeKey() === "dark" ? "card" : "background"))];
  if (!top || !layer || top.a <= 0 || top.a >= 1) return undefined;
  if (top.a >= alpha) return fill;
  // Mixed as the renderer lays one over the other, in sRGB.
  const color = mix({ ...top, a: 1 }, layer, top.a / alpha, "srgb");
  return setColorAlpha(formatOklch(toOklch({ ...color, a: 1 })), alpha);
}

/**
 * A control in the theme's own fill. An opaque fill stays as the theme wrote it. A translucent one is a veil for a
 * plain page, so it gets denser and blurs what lies behind: it looks the same on the page and its label reads over a
 * picture. `cover` sets that density for every fill, an opaque one too. `nested` keeps the veil, because the material
 * around it already blurs.
 */
export function resolveOwnFill(
  options: OwnFillOptions & { nested?: boolean; cover?: number },
): ControlInteractionProps {
  const state = options.state ?? {};
  if (options.nested || isContrastHigh() || platform.idiom === "terminal") return state;
  const blurs = supportsCssBlur({ os: platform.os, version: platform.version });
  const alpha = blurs ? clampCover(options.cover ?? FROSTED_FILL_ALPHA) : 1;
  const dense = (fill: string): string | undefined => {
    if (options.cover === undefined) return denser(fill, alpha);
    return (parseColor(fill)?.a ?? 0) > 0 ? setColorAlpha(onPage(fill), alpha) : undefined;
  };
  const frosted = (style: ViewStyle | undefined, name: QuietFillToken | undefined): string | undefined => {
    const own = style?.backgroundColor;
    const fill = typeof own === "string" ? own : name && readColor(name);
    return fill ? dense(fill) : undefined;
  };
  const out = { ...state };
  const rest = frosted(state.style, options.fill);
  if (rest)
    out.style = { ...state.style, backgroundColor: rest, ...(blurs ? { backdropFilter: FROSTED_FILL_BLUR } : {}) };
  if (options.interactive) {
    const over = frosted(state.hoverStyle, "accent") ?? (rest ? readColor("accent") : undefined);
    const pressed = frosted(state.activeStyle, "accent-active") ?? (rest ? readColor("accent-active") : undefined);
    if (over) out.hoverStyle = { ...state.hoverStyle, backgroundColor: over };
    if (pressed) out.activeStyle = { ...state.activeStyle, backgroundColor: pressed };
  }
  return out;
}

type ResolveProgressiveBlurOptions = {
  edge?: ProgressiveBlurEdge;
  radius?: number;
  scrollView?: ViewRef;
  scrim?: boolean;
};

type ProgressiveBlurHostProps = {
  ios?: { scrollEdgeElement?: ScrollEdgeElement };
};

type ProgressiveBlurBand = {
  readonly id: string;
  readonly style: ViewStyle;
};

type ProgressiveBlurRender = {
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
 * - On Linux, GPUI, terminals, or with high contrast, degrades cleanly to an opaque-edge OKLCH theme scrim so foreground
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
 * secondary chrome (`Separator`, muted `Text`) resting inside an active translucent surface. Skipped on terminals, high
 * contrast, and Windows (where `mixBlendMode` ancestors suppress `windows.backdrop: blur`).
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
