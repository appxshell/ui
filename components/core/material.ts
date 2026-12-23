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
  type MaterialPath,
  type MaterialPreset,
  type MaterialProp,
  type MaterialSpec,
  normalizeMaterialProp,
  PROGRESSIVE_BLUR_LAYERS,
  type ProgressiveBlurEdge,
  resolveCssMaterialStyle,
  resolveEdgeFadeMask,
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
 * - Quarter-circle bezel optical lens refraction (`refract * (1 - sqrt((2 - x) * x))`) along true edge normals
 * - Edge chromatic RGB wavelength dispersion (`dispersion`) with 5-tap spectral blend on clear glass
 * - Adaptive Golden-Angle Vogel disk Gaussian blur with per-pixel Interleaved Gradient Noise rotation (zero ringing)
 * - Fluent-style luminosity flattening (`luminosity`), saturation lift (`saturate`), HUD dimming (`dim`), and fine
 *   film-grain noise (`noise`) for Acrylic & view-level Mica over in-app wallpapers
 * - Volumetric inner bevel shading, 3D Fresnel grazing lift, and warm bottom caustic (`inner_shade`)
 * - IOS 26 45-degree diagonal dual-edge specular rim (`rim_shine`, softened 0.55x + subtle outer anchor in dark mode)
 * - Hue-preserving interactive press glow (`L' = L^(1/(1+glow))`) radiating from the pointer contact point
 */
export const SURFACE_MATERIAL_WGSL = `
struct Uniforms {
  tint: vec4f,
  rim: vec4f,
  blur: f32,
  saturate: f32,
  tint_scale: f32,
  bevel: f32,
  refract: f32,
  dispersion: f32,
  rim_mode: f32,
  rim_shine: f32,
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

fn sample_clamped(uv: vec2f) -> vec4f {
  return sample_backdrop(clamp(uv, vec2f(0.001, 0.001), vec2f(0.999, 0.999)));
}

fn hash_noise(p: vec2f) -> f32 {
  let cell = bitcast<vec2u>(vec2i(floor(p)));
  var h = cell.x * 374761393u + cell.y * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  h = h ^ (h >> 16u);
  return f32(h & 0x00ffffffu) / 16777216.0;
}

// High-frequency Interleaved Gradient Noise (Jimenez) without trig: pushes Vogel-disk rotation energy into invisible
// blue-noise frequencies instead of low-frequency water-ripple mottling at large blur radii.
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

fn bevel_height(d: f32, bev: f32) -> f32 {
  let t = pow(clamp(-d / max(bev, 1.0), 0.0, 1.0), 1.0 / 1.4);
  return sqrt(max(1.0 - (1.0 - t) * (1.0 - t), 0.0));
}

fn sample_vogel(center_uv: vec2f, radius: f32, inv: vec2f, rot: f32, size: vec2f, half_size: vec2f, corner_r: f32) -> vec4f {
  let center = sample_clamped(center_uv);
  if (radius < 0.5) {
    return center;
  }
  let taps = select(select(64, 32, radius <= 11.0), 16, radius <= 2.5);
  let f_taps = f32(taps);
  // Accumulate blur in fast linear-light space (gamma 2.0) and mask taps outside the rounded glass silhouette
  // (inspired by liquid-glass frostedRadial) so outer page gray never bleeds into the glass rim.
  var accum_rgb = center.rgb * center.rgb;
  var accum_a = center.a;
  var total_w = 1.0;
  let golden = 2.39996323;
  for (var i: i32 = 1; i <= 64; i = i + 1) {
    if (i > taps) {
      break;
    }
    let fi = f32(i);
    let t = sqrt((fi - 0.5) / f_taps);
    let angle = fi * golden + rot;
    let offset = vec2f(cos(angle), sin(angle)) * (t * radius) * inv;
    let tap_uv = center_uv + offset;
    let tap_sdf = sd_round_box(tap_uv * size - half_size, half_size, corner_r);
    let w = exp(-1.85 * t * t) * step(tap_sdf, 0.5);
    if (w > 0.0001) {
      let s = sample_clamped(tap_uv);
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

  // Generic smooth refraction field (field_r = min(max(corner_r, lens_w), min(half_size))): keeps refraction
  // direction C-infinity smooth across every corner and widget size (buttons, bars, cards, modals) with zero kinks,
  // while exact silhouette clipping and specular highlights keep corner_r.
  let bev = min(uniforms.bevel, min(half_size.x, half_size.y) * 0.85);
  let lens_w = min(bev * 1.6, min(half_size.x, half_size.y));
  let field_r = min(max(corner_r, lens_w), min(half_size.x, half_size.y));
  let f_sdf = sd_round_box(p, half_size, field_r);
  let fdx = sd_round_box(p + vec2f(e, 0.0), half_size, field_r) - f_sdf;
  let fdy = sd_round_box(p + vec2f(0.0, e), half_size, field_r) - f_sdf;
  let way = normalize(vec2f(fdx, fdy) + vec2f(0.00001, 0.00001));

  let radius = max(uniforms.blur, 0.0);
  // Subtle convex center magnification on low-blur refractive glass (gives mid-card bands tactile lens volume).
  var base_center_uv = uv;
  if (uniforms.refract > 2.0 && bev > 0.5) {
    let h_dome = bevel_height(sdf, max(bev, 1.0));
    let mag_k = 0.032 * clamp(uniforms.refract / 10.0, 0.0, 1.0) * (1.0 - smoothstep(2.0, 12.0, radius));
    base_center_uv = vec2f(0.5, 0.5) + (uv - vec2f(0.5, 0.5)) / (1.0 + mag_k * h_dome);
  }

  // Generic normalized dual-zone convex glass lens profile f(t), t = clamp(dist_in / lens_w, 0, 1):
  // - Outer grazing lip (t -> 0): steep inward Snell total-internal-reflection bend (-way) producing the crisp
  //   outer rim clearance and compressed edge caustics.
  // - Convex lens body (t in 0.16..1): smooth outward sampling (+way) drawing surrounding rim color uniformly
  //   inward across all edges and corners with zero shape-specific heuristics or hardcoded pixel constants.
  var bend = vec2f(0.0, 0.0);
  var lip = 0.0;
  var dome = 0.0;
  if (uniforms.refract > 0.001 && lens_w > 0.5) {
    let t = clamp(dist_in / lens_w, 0.0, 1.0);
    lip = exp(-pow(t / 0.1, 1.8));
    dome = sin(3.14159265 * pow(max(t, 0.0001), 0.85)) * (1.0 - lip) * (1.0 - t);
    let pull_in = min(uniforms.refract * 2.1, min(size.x, size.y) * 0.44) * lip;
    let dome_blur_fade = 1.0 - smoothstep(4.0, 16.0, radius) * 0.65;
    let pull_out = min(uniforms.refract * 0.72, lens_w * 0.36) * dome * dome_blur_fade;
    bend = -way * (pull_in - pull_out) * inv;
  }
  let base_uv = base_center_uv + bend;

  // Generic normalized bezel & lens-dome optical feathering keeps refracted edges silky at every size.
  let edge_band = select(0.0, 1.0 - smoothstep(0.0, max(bev * 0.75, 1.0), dist_in), bev > 0.5);
  let low_blur_k = 1.0 - smoothstep(8.0, 18.0, radius);
  let edge_blur = (edge_band * edge_band * min(uniforms.refract * 0.18, 2.2) + dome * min(uniforms.refract * 0.24, 2.4)) * low_blur_k;
  let rot = ign_blue(px) * 6.2831853;
  var bg = sample_vogel(base_uv, radius + edge_blur, inv, rot, size, half_size, corner_r);

  // Subtle internal glass slab scatter (4-tap wide bloom on low-blur refractive glass): gives vivid bands behind
  // clear glass a soft optical halo while keeping text legible.
  if (radius < 6.0 && uniforms.refract > 2.0) {
    let scatter_k = 0.12 * (1.0 - smoothstep(1.5, 6.0, radius));
    let sc_r = 7.0 * inv;
    let s1 = sample_clamped(base_uv + vec2f(sc_r.x, 0.0));
    let s2 = sample_clamped(base_uv - vec2f(sc_r.x, 0.0));
    let s3 = sample_clamped(base_uv + vec2f(0.0, sc_r.y));
    let s4 = sample_clamped(base_uv - vec2f(0.0, sc_r.y));
    let scatter = (s1 + s2 + s3 + s4) * 0.25;
    bg = mix(bg, scatter, scatter_k);
  }

  // Subtle 7-tap spectral chromatic dispersion confined to the outermost grazing lip (zero orange/yellow fringing
  // around interior corner blobs, fading cleanly as diffusion frost increases).
  let bend_len = length(bend);
  let disp_fade = (1.0 - smoothstep(4.0, 14.0, radius)) * lip;
  if (uniforms.dispersion > 0.001 && bend_len > 0.0002 && disp_fade > 0.02) {
    let spread = bend * uniforms.dispersion * 0.65 * disp_fade;
    let sa = sample_clamped(base_uv + spread).rgb;
    let sb = sample_clamped(base_uv + spread * 0.6667).rgb;
    let sc = sample_clamped(base_uv + spread * 0.3333).rgb;
    let sd = bg.rgb;
    let sf = sample_clamped(base_uv - spread * 0.3333).rgb;
    let sg = sample_clamped(base_uv - spread * 0.6667).rgb;
    let sk = sample_clamped(base_uv - spread).rgb;
    let spectral = vec3f(
      (sa.r + sb.r * 0.6667 + sc.r * 0.3333) * 0.5,
      (sb.g * 0.3333 + sc.g * 0.6667 + sd.g + sf.g * 0.6667 + sg.g * 0.3333) / 3.0,
      (sf.b * 0.3333 + sg.b * 0.6667 + sk.b) * 0.5,
    );
    bg = vec4f(mix(bg.rgb, spectral, 0.42 * disp_fade), bg.a);
  }

  // Glisse finish order: subtle white-point contrast lift in light mode -> saturation -> highlight lift.
  let raw_gained = clamp(bg.rgb * max(uniforms.gain, 0.1), vec3f(0.0), vec3f(1.0));
  let contrast_k = select(1.03, 1.0, uniforms.dark_mode > 0.5);
  let gained = clamp((raw_gained - vec3f(0.5)) * contrast_k + vec3f(0.5), vec3f(0.0), vec3f(1.0));
  let luma = dot(gained, vec3f(0.2126, 0.7152, 0.0722));
  var color = clamp(mix(vec3f(luma), gained, uniforms.saturate), vec3f(0.0), vec3f(1.0));

  // Light-mode tone balance: restrained white-point lift on near-zero clear glass only (avoids bleached white-paper
  // look), plus optical top-surface cool crystal absorption (liquid-glass topDim) and subtle cool-frost body color
  // so frosted & acrylic glass read with tactile material presence instead of bare white transparency.
  let base_tint_a = uniforms.tint.a * uniforms.tint_scale;
  let pre_luma = dot(color, vec3f(0.2126, 0.7152, 0.0722));
  if (uniforms.dark_mode < 0.5) {
    let cur_sat = max(color.r, max(color.g, color.b)) - min(color.r, min(color.g, color.b));
    let neutral_hi = smoothstep(0.72, 0.95, pre_luma) * (1.0 - smoothstep(0.08, 0.28, cur_sat));
    let lift_blur = mix(0.28, 0.02, smoothstep(1.2, 12.0, radius));
    let lift_veil = 1.0 - smoothstep(0.14, 0.42, base_tint_a) * 0.75;
    let lift_k = neutral_hi * lift_blur * lift_veil;
    color = mix(color, vec3f(0.985, 0.99, 0.996), lift_k);
    if (uniforms.refract > 1.0) {
      let glass_k = mix(0.32, 1.0, 1.0 - smoothstep(6.0, 18.0, radius));
      let ny = p.y / max(half_size.y, 1.0);
      let nx = p.x / max(half_size.x, 1.0);
      let top_refl = (1.0 - smoothstep(-0.15, 0.85, ny)) * (1.0 - nx * 0.12);
      let top_k = (0.048 * top_refl + 0.015) * glass_k * (1.0 - base_tint_a * 0.65);
      let top_dim = pow(clamp(vec3f(1.0) - vec3f(1.0, 1.0, 0.72) * top_k, vec3f(0.2), vec3f(1.0)), vec3f(1.0 / 2.2));
      color *= top_dim;
    }
  }

  if (uniforms.luminosity > 0.001) {
    let target_luma = dot(uniforms.tint.rgb, vec3f(0.2126, 0.7152, 0.0722));
    let blended_luma = mix(luma, target_luma, clamp(uniforms.luminosity, 0.0, 1.0));
    color = clamp(color + vec3f(blended_luma - luma), vec3f(0.0), vec3f(1.0));
  }

  let backdrop = mix(uniforms.tint.rgb, color, clamp(bg.a, 0.0, 1.0));

  // Adaptive local-luminance legibility + frosted body tint:
  // - Light mode: airy clear glass stays crisp while denser frosted/regular glass mixes in a tactile cool-silver
  //   frosted body tone (~0.91) so regular & acrylic cards read as physical frosted glass rather than flat white.
  // - Dark mode: lifts raw dark card tokens (~0.16) toward a luminous smoky frosted slate (~0.46) matching macOS 26.
  let oppose_luma = select(1.0 - smoothstep(0.15, 0.45, luma), smoothstep(0.55, 0.85, luma), uniforms.dark_mode > 0.5);
  let edge_soften = (1.0 - smoothstep(0.0, 9.0, dist_in)) * select(0.08 + 0.1 * base_tint_a, 0.08, uniforms.dark_mode > 0.5);
  let tint_a = clamp(base_tint_a + oppose_luma * 0.06 * base_tint_a + edge_soften, 0.0, 0.96);
  let light_frost_k = clamp(smoothstep(0.24, 0.62, base_tint_a) * 0.72 + smoothstep(3.0, 12.0, radius) * 0.28, 0.0, 0.84);
  let light_frosted_tint = mix(uniforms.tint.rgb, vec3f(0.892, 0.905, 0.928), light_frost_k);
  let dark_frosted_tint = mix(uniforms.tint.rgb, vec3f(0.46, 0.48, 0.52), 0.72);
  let effective_tint_rgb = select(light_frosted_tint, dark_frosted_tint, uniforms.dark_mode > 0.5);
  var rgb = mix(backdrop, effective_tint_rgb, tint_a);

  // Physical glass front-surface reflection:
  // - Light mode: soft overhead sky reflection over vivid/darker mid-bands.
  // - Dark mode: ambient frosted glass surface scatter (top-to-bottom soft sheen) so even low-veil dark clear
  //   glass reads as a tangible smoky crystal slab floating above dark backgrounds.
  if (uniforms.dark_mode < 0.5) {
    if (uniforms.refract > 1.0) {
      let glass_k = mix(0.28, 1.0, 1.0 - smoothstep(6.0, 18.0, radius));
      let v_pos = clamp(uv.y, 0.0, 1.0);
      let dome_reflect = (0.55 + 0.45 * (1.0 - v_pos)) * (1.0 - smoothstep(0.0, 1.0, abs(v_pos - 0.38) * 1.45));
      let surf_vis = 0.35 + 0.65 * (1.0 - pre_luma);
      let reflect_tint = vec3f(0.94, 0.97, 1.0);
      rgb = mix(rgb, reflect_tint, clamp((0.032 + 0.06 * dome_reflect) * surf_vis * glass_k, 0.0, 0.11));
    }
  } else {
    let v_pos = clamp(uv.y, 0.0, 1.0);
    let top_sheen = 0.65 + 0.35 * (1.0 - v_pos);
    let ambient_frost = clamp(0.11 + base_tint_a * 0.14, 0.1, 0.24) * top_sheen;
    rgb = mix(rgb, vec3f(0.62, 0.65, 0.7), ambient_frost);
  }

  // Fine physical-pixel micro-frost grain (softened in dark mode where low-luminance noise is more perceptually salient).
  if (uniforms.noise > 0.0001) {
    let grain_amp = uniforms.noise * select(1.0, 0.55, uniforms.dark_mode > 0.5);
    let grain = (hash_noise(px * 2.0 + vec2f(17.3, 31.7)) - 0.52) * grain_amp;
    rgb = clamp(rgb + vec3f(grain), vec3f(0.0), vec3f(1.0));
  }

  // 3D bevel height field: dark-mode inner depth shading, Fresnel grazing lift & subtle bottom caustic (light mode stays clean).
  let up = clamp(-dir.y, 0.0, 1.0);
  let down = clamp(dir.y, 0.0, 1.0);
  let left = clamp(-dir.x, 0.0, 1.0);
  let right = clamp(dir.x, 0.0, 1.0);
  if (uniforms.inner_shade > 0.001 && uniforms.bevel > 0.5) {
    let bev_h = max(uniforms.bevel, 1.0);
    let h = bevel_height(sdf, bev_h);
    let hx = (bevel_height(sdf + dx, bev_h) - h) / e;
    let hy = (bevel_height(sdf + dy, bev_h) - h) / e;
    let normal = normalize(vec3f(-hx * 28.0, -hy * 28.0, 1.0));
    let fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 5.0);
    let depth = clamp(1.0 - h, 0.0, 1.0);

    if (uniforms.dark_mode > 0.5) {
      let inner_band = 1.0 - smoothstep(0.0, bev_h * 0.24, dist_in);
      let shade_dark = inner_band * (up * 0.32 + left * 0.22 + right * 0.1 + down * 0.06) * uniforms.inner_shade * 0.045;
      rgb *= pow(clamp(1.0 - shade_dark, 0.2, 1.0), 1.0 / 2.2);
    }

    let lit_side = right * 0.55 + up * 0.45 + left * 0.35;
    rgb = mix(rgb, uniforms.rim.rgb, clamp(fresnel * lit_side * uniforms.inner_shade * 0.28, 0.0, 0.24));

    let caustic_fade = 1.0 - smoothstep(10.0, 22.0, radius);
    let caustic = smoothstep(0.72, 0.98, depth) * down * uniforms.inner_shade * caustic_fade * mix(0.06, 0.04, uniforms.dark_mode);
    rgb = clamp(rgb + vec3f(1.0, 1.0, 1.0) * caustic, vec3f(0.0), vec3f(1.0));
  }

  // Precision directional edge lighting calibrated against macOS 26 Liquid Glass & liquid-glass uBezelShine:
  // - rim_mode == 0 (diagonal): 1.22pt dynamic-width 45° key/fill lip + broad inner halo, paired in light clear
  //   glass with a delicate cool glass-thickness groove just inside the bright lip so the edge reads crisp on white.
  // - rim_mode == 1 (along): top & bottom horizontal edge light (|dir.y|^3) + 8pt exponential inner glow.
  if (uniforms.rim_shine > 0.001) {
    let luma_rim = mix(1.16, 0.86, smoothstep(0.55, 0.94, luma));
    let mode_scale = mix(1.0, 0.78, uniforms.dark_mode) * luma_rim;
    if (uniforms.rim_mode > 0.5) {
      let facing = abs(dir.y);
      if (facing > 0.001 && dist_in < 8.0) {
        let along = dist_in / 1.6;
        let line = select(0.0, (1.0 - pow(along, 1.5)) * 0.55, along < 1.0);
        let halo = 0.28 * exp(-dist_in / 2.6) * (1.0 - dist_in / 8.0);
        let shine = uniforms.rim_shine * mode_scale * pow(facing, 3.0) * max(line, halo) * uniforms.rim.a;
        rgb = mix(rgb, uniforms.rim.rgb, clamp(shine, 0.0, 0.52));
      }
    } else {
      // Subtle cool glass-edge thickness groove (1.2..3.6pt) on light clear/refractive glass so the bright outer lip pops.
      if (uniforms.dark_mode < 0.5 && uniforms.refract > 2.0) {
        let groove_d = (dist_in - 2.1) / 1.15;
        let groove = exp(-groove_d * groove_d) * (1.0 - smoothstep(6.0, 18.0, radius)) * clamp(uniforms.refract / 8.0, 0.0, 1.0);
        rgb = mix(rgb, rgb * vec3f(0.89, 0.915, 0.955), groove * 0.58);
      }
      let to_light = abs(dir.x + dir.y);
      let along_w = 1.45 * sqrt(max(1.0, to_light));
      let along = dist_in / along_w;
      let crisp_lip = select(0.0, pow(min(1.0, to_light), 1.35) * (1.0 - pow(along, 1.5)), along < 1.0);
      let key = clamp(dot(dir, vec2f(-0.7071, -0.7071)), 0.0, 1.0);
      let fill = clamp(dot(dir, vec2f(0.7071, 0.7071)), 0.0, 1.0);
      let dir_weight = 0.28 + 0.72 * max(key, 0.65 * fill);
      let halo = clamp(1.0 - dist_in / 9.0, 0.0, 1.0);
      let clear_boost = select(1.0, 1.24, uniforms.dark_mode < 0.5 && uniforms.refract > 3.5);
      let profile = max(0.82 * crisp_lip * clear_boost, 0.36 * dir_weight * halo * halo);
      let shine = uniforms.rim_shine * mode_scale * profile * uniforms.rim.a;
      rgb = mix(rgb, uniforms.rim.rgb, clamp(shine, 0.0, 0.74));
    }
  }

  // Subtle dark outer hairline in dark mode only; light mode stays clean & luminous (depth comes from outer drop shadow).
  if (uniforms.dark_mode > 0.5) {
    let outer = 1.0 - smoothstep(0.0, 1.2, dist_in);
    rgb = mix(rgb, vec3f(0.0, 0.0, 0.0), outer * 0.22);
  }

  // Hue-preserving interactive press glow: L' = L^(1 / (1 + g)), keeping blacks black and hues vibrant.
  if (uniforms.glow > 0.001) {
    let gp = select(half_size, vec2f(uniforms.glow_x, uniforms.glow_y), uniforms.glow_x >= 0.0);
    let gr = clamp(max(size.x, size.y) * 0.72, 48.0, 220.0);
    let gd = (px - gp) / gr;
    let g = uniforms.glow * exp(-dot(gd, gd) * 1.8);
    let cur_l = max(dot(rgb, vec3f(0.2126, 0.7152, 0.0722)), 0.0001);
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
  /** Optional additive `plus-lighter` specular sheen film for pure CSS glass surfaces (skipped on Windows/terminals). */
  cssSheenOverlayStyle?: ViewStyle;
  /** Platform-specific native backdrop props (`ios`, `macos`, `windows`), kept opaque to component files. */
  hostProps?: SurfaceHostProps;
  /** Uniforms for `<Shader>` when `path === "shader"`. */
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
  const cssMaterial = resolveCssMaterialStyle(platform.os, spec, dark);
  // Soft borderless float shadow for light Liquid Glass (matches native `glassEffect` without dark theme outline strokes).
  const glassFloatShadow =
    elevation && !dark && spec.nativeGlass !== "none"
      ? "0 5px 16px oklch(0 0 0 / 0.055), 0 1px 2px oklch(0 0 0 / 0.025)"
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
    const shaderTint = tintOverride === null ? setColorAlpha(rawTint, 0) : (tintOverride ?? tunedTint);
    const shaderTintScale = tintOverride === null ? 0 : 1;
    const shaderShadow =
      glassFloatShadow ??
      (elevation
        ? dark
          ? "0 8px 24px oklch(0 0 0 / 0.34)"
          : "0 5px 16px oklch(0 0 0 / 0.055), 0 1px 2px oklch(0 0 0 / 0.025)"
        : undefined);
    return {
      translucent: true,
      material: preset,
      path: "shader",
      style: {
        ...baseStyle,
        backgroundColor: effectiveTint ?? tunedTint,
        ...(shaderShadow ? { boxShadow: shaderShadow } : {}),
      },
      shaderRenderScale: softLowRes ? 0.5 : 1,
      shaderUniforms: {
        tint: shaderTint,
        rim: readColor("glass-rim"),
        blur: spec.blur,
        saturate: sat,
        tint_scale: shaderTintScale,
        bevel: spec.bevel,
        refract: spec.refract,
        dispersion: spec.dispersion,
        rim_mode: spec.rimMode === "along" ? 1 : 0,
        rim_shine: spec.rimShine,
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
  // exact `backdropFilter` (+ solid-alpha `maskImage` on iOS/macOS to strip Apple's tinted vibrancy layer).
  const canAdditiveOverlay = platform.os !== "windows" && platform.idiom !== "terminal" && !isContrastHigh();
  // On iOS/macOS, `backdropFilter` only blurs (ignoring brightness/contrast).
  // - Light mode: restrained cool-pearl glass body tint + minimal `plus-lighter` lift on near-zero clear glass only
  //   so frosted & acrylic surfaces keep tangible material color instead of bleaching pure white.
  // - Dark mode: luminous smoky-slate frosted tint (`oklch(0.42 0.01 255)`) matching macOS 26 Native & WGSL.
  const clearLiftBias = Math.max(0, 1 - spec.blur / 6) * Math.max(0, 1 - spec.tintScale / 0.45);
  const lightWhiteLiftAlpha =
    !dark && canAdditiveOverlay && spec.dim >= 0.95 ? Math.round(0.045 * clearLiftBias * 1000) / 1000 : 0;
  const darkFrostAlpha = dark ? Math.round(Math.min(0.68, 0.18 + spec.tintScale * 0.48) * 1000) / 1000 : 0;
  const lightGlassAlpha = Math.round(targetVeilAlpha * 1000) / 1000;
  const cssBaseTint =
    tintOverride === null
      ? undefined
      : (tintOverride ??
        (dark
          ? `oklch(0.46 0.01 255 / ${darkFrostAlpha})`
          : spec.blur >= 6 && spec.tintScale >= 0.35 && spec.dim >= 0.95
            ? `oklch(0.935 0.008 248 / ${lightGlassAlpha})`
            : spec.blur >= 3 && spec.dim >= 0.95
              ? `oklch(0.962 0.006 245 / ${lightGlassAlpha})`
              : lightWhiteLiftAlpha > 0
                ? setColorAlpha(rawTint, Math.max(0.06, targetVeilAlpha - lightWhiteLiftAlpha * 0.3))
                : tunedTint));

  const cornerStyle: ViewStyle = {
    ...(cornerRadius > 0 ? { borderRadius: cornerRadius } : {}),
    borderCurve: cornerCurve(),
  };
  const cssSheenOverlayStyle: ViewStyle | undefined =
    canAdditiveOverlay && (spec.rimShine >= 0.4 || lightWhiteLiftAlpha > 0)
      ? {
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          pointerEvents: "none",
          ...cornerStyle,
          ...(lightWhiteLiftAlpha > 0 ? { backgroundColor: `oklch(1 0 0 / ${lightWhiteLiftAlpha})` } : {}),
          backgroundImage: cssMaterial.backgroundImage,
          mixBlendMode: "plus-lighter",
        }
      : undefined;

  const separateMaskedBackdrop = Boolean(cssMaterial.maskImage);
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

  const cssOuterShadow = !dark && spec.nativeGlass !== "none" ? undefined : dropShadow;
  const activeStyle: ViewStyle | undefined = interactive
    ? {
        ...(allowSwell ? { transform: [{ scale: 1.03 }] } : {}),
        backgroundImage: `${pressGlowLayer}, ${cssMaterial.backgroundImage}`,
        boxShadow: combineShadow(`${pressRimLift}, ${cssMaterial.boxShadow}`, cssOuterShadow),
      }
    : undefined;

  return {
    translucent: true,
    material: preset,
    path: "css",
    style: {
      ...baseStyle,
      ...(interactive ? springMotion("snappy", "transform") : {}),
      boxShadow: combineShadow(cssMaterial.boxShadow, cssOuterShadow),
      ...(cssBaseTint ? { backgroundColor: cssBaseTint } : {}),
      ...(cssSheenOverlayStyle ? {} : { backgroundImage: cssMaterial.backgroundImage }),
      ...(separateMaskedBackdrop ? {} : { backdropFilter: cssMaterial.backdropFilter }),
    },
    activeStyle,
    cssBackdropClipStyle,
    cssBackdropStyle,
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
