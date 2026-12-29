// A planned surface drawn in WGSL: the one shader of every material, and the uniforms that tell it which.

import { resolveBlurKernel, resolveGlassTransfer } from "../../theme";
import { filledEdgeOpacity, readColor } from "./faces";
import { faceColor } from "./material-css";
import type { SurfacePlan, SurfaceRender } from "./material-plan";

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
 * - Luminance and chroma face transfer (`emission`, `transfer`; `resolveGlassTransfer`) under fine film grain (`noise`)
 * - IOS 26 45-degree diagonal dual-edge specular rim (`rim_shine`, softened 0.55x + subtle outer anchor in dark mode)
 * - Hue-preserving interactive press glow (`L' = L^(1/(1+glow))`) radiating from the pointer contact point
 */
export const SURFACE_MATERIAL_WGSL = `
struct Uniforms {
  tint: vec4f,
  rim: vec4f,
  emission: vec3f,
  transfer: vec4f,
  glint_params: vec4f,
  contour_cfg: vec2f,
  kernel: vec4f,
  dense: f32,
  fold: f32,
  // Opacity of a control's fill at its very edge; 0 where nothing fills the glass.
  fill_edge: f32,
  blur: f32,
  bevel: f32,
  refract: f32,
  dispersion: f32,
  rim_mode: f32,
  rim_shine: f32,
  glint_direction: f32,
  noise: f32,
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

  let luma_w = vec3f(0.2126, 0.7152, 0.0722);
  let bg_luma = dot(bg.rgb, luma_w);

  // Apple iOS/macOS 26/27 luminance/chroma split face transfer:
  //   face = emission + T * (Y + L * Y * (1 - Y)) + G * (backdrop - Y)
  // Keeps dark glass deep (32/255 emission) while lifting midtone luminance and preserving vivid color chroma,
  // and keeps clear glass crisp and transmissive (T = 0.954) across the entire 0..1 slider.
  let trans_t = uniforms.transfer.x;
  let luma_lift = uniforms.transfer.y;
  let chroma_gain = uniforms.transfer.z;
  let has_explicit_tint = uniforms.transfer.w > 0.5;

  let lifted_y = clamp(bg_luma + luma_lift * bg_luma * (1.0 - bg_luma), 0.0, 1.0);
  var transmitted = (vec3f(lifted_y * trans_t) + (bg.rgb - vec3f(bg_luma)) * chroma_gain) * coverage;
  var transmission = trans_t;
  var face = uniforms.emission + transmitted;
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
  var rgb = clamp(face, vec3f(0.0), vec3f(1.0));

  if (has_explicit_tint && uniforms.tint.a > 0.001) {
    // The fill of a control (decision 0015) is solid under the label and thins toward the edge, where the glass shows.
    let thin = clamp(1.0 - dist_in / max(min_side * 0.2, 3.0), 0.0, 1.0);
    let fill_a = mix(1.0, uniforms.fill_edge, thin * thin);
    let tint_a = select(clamp(uniforms.tint.a, 0.0, 0.85), fill_a * uniforms.tint.a, uniforms.fill_edge > 0.0);
    rgb = mix(rgb, uniforms.tint.rgb, tint_a);
    transmitted *= (1.0 - tint_a);
    transmission *= (1.0 - tint_a);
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

/** The layer's shadow, except that light glass gets a soft one of its own that matches the system's. */
function floatShadow({ spec, dark, elevation, dropShadow }: SurfacePlan): string | undefined {
  if (!elevation) return undefined;
  const light = "0 6px 18px oklch(0 0 0 / 0.085), 0 1.5px 4px oklch(0 0 0 / 0.055)";
  if (dark) return dropShadow ?? "0 8px 24px oklch(0 0 0 / 0.34)";
  return spec.nativeGlass === "none" ? (dropShadow ?? light) : light;
}

export function drawShader(plan: SurfacePlan): SurfaceRender {
  const { spec, preset, intensity, dark, rim, fill, wash } = plan;
  const kernel = resolveBlurKernel(preset, spec.blur, intensity);
  const gaussian = kernel.sharpWeight > 0 || spec.blur >= 3.5;
  // Under a wash lies bare glass instead of the material's own face, so that a low cover lets more through.
  const face = resolveGlassTransfer(wash ? "glass" : preset, dark, intensity);
  const tint = fill ?? wash;
  const placeholder = faceColor(plan);
  return {
    translucent: true,
    material: preset,
    filled: fill !== undefined,
    path: "shader",
    style: { ...plan.baseStyle, boxShadow: floatShadow(plan) },
    ...(placeholder ? { shaderPlaceholder: placeholder } : {}),
    shaderUniforms: {
      tint: tint ?? "transparent",
      rim: rim ? readColor("glass-rim") : "transparent",
      emission: [...face.emissionRgb],
      transfer: [face.transmittance, face.lumaLift, face.chromaGain, tint ? 1 : 0],
      glint_params: [face.glintLuminance, face.glintFaceGain, face.glintVibrancy, face.contourStrength],
      contour_cfg: [face.contourDirectionality, face.bevelShadowStrength],
      kernel: [kernel.sharpSigma, kernel.sharpWeight, kernel.wideSigma, gaussian ? 1 : 0],
      dense: face.dense,
      fold: face.fold,
      fill_edge: fill !== undefined ? filledEdgeOpacity() : wash ? 1 : 0,
      blur: spec.blur,
      bevel: spec.bevel,
      refract: spec.refract,
      dispersion: spec.dispersion,
      rim_mode: spec.rimMode === "along" ? 1 : 0,
      rim_shine: rim ? spec.rimShine : 0,
      glint_direction: face.glintDirection,
      noise: spec.noise,
      corner_r: plan.cornerRadius,
      dark_mode: dark ? 1 : 0,
      glow: 0,
      glow_x: -1,
      glow_y: -1,
    },
  };
}
