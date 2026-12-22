// Layer backdrop, Optical Glass runtime bridge, and overlay chrome factories.
// Control face paint, focus rings and optional native control registration live in `./faces.ts`.

import {
  type BackdropMaterial,
  context,
  type MacOsBackdrop,
  platform,
  reduceMotion,
  shadersAvailable,
  type ShaderUniform,
  type ViewStyle,
  type WindowsBackdrop,
} from "nsh";
import { titleBar } from "nsh/desktop";

import {
  type AppearanceValue,
  DEFAULT_LAYER_CLARITY,
  GLASS_CLARITIES,
  type GlassClarity,
  type GlassClaritySpec,
  type GlassPath,
  glassPath,
  type Layer,
  resolveBlurFilter,
  resolvePlatformBackdrop,
  type SurfaceHost,
  type SurfaceSlot,
  type WindowBackdrop,
} from "../../theme";
import { cornerCurve, modeKey, readColor, resolvePaint, scaleColorAlpha } from "./faces";
import { springMotion } from "./motion";
import { currentControls, currentLayers, currentMotion, currentWindowBackdrop, isContrastHigh } from "./theme";

export type { GlassClarity, GlassClaritySpec, SurfaceHost, SurfaceSlot } from "../../theme";

/** True inside a layer that already draws a translucent backdrop; nested surfaces degrade to solid. */
export const InsideTranslucent = context(false);

/** Options bag accepted by `resolveSurface()`. */
export type ResolveSurfaceOptions = {
  /** Which stacking layer this surface belongs to. */
  layer: Layer;
  /** Whether the surface sits inside the main window (`"view"`, default) or a separate popup window (`"popup"`). */
  host?: SurfaceHost;
  /** Semantic role for platform backdrop material & blending selection. */
  slot?: SurfaceSlot;
  /** Optical glass clarity tier override (defaults to `DEFAULT_LAYER_CLARITY[layer]`). */
  clarity?: GlassClarity;
  /** Force an opaque solid surface even when the layer requests glass or system backdrop. */
  solid?: boolean;
  /** Enable interactive liquid glass response on iOS 26 / macOS 27 / Android 13+. */
  interactive?: boolean;
  /** Include the layer's elevation drop shadow when present (default `true`). */
  elevation?: boolean;
  /** Allow resolving to the WGSL `<Shader>` path (defaults to `true` when `host === "view"`, `false` for `"popup"`). */
  allowShader?: boolean;
};

/**
 * Cross-platform Optical Glass WGSL shader (decision 0008):
 *
 * - Rounded-box SDF optical lens refraction near the glass perimeter
 * - 36-tap Golden-Angle Vogel disk Gaussian blur with per-pixel Interleaved Gradient Noise rotation (zero
 *   ghosting/ringing)
 * - Appearance-aware saturation lift (light 1.65x, dark <= 1.42x to prevent neon bleed)
 * - Straight-alpha tint composition + directional contour specular rim
 */
export const OPTICAL_GLASS_WGSL = `
struct Uniforms {
  tint: vec4f,
  rim: vec4f,
  blur: f32,
  saturate: f32,
  tint_scale: f32,
  refract: f32,
}

fn sample_clamped(uv: vec2f) -> vec4f {
  return sample_backdrop(clamp(uv, vec2f(0.001, 0.001), vec2f(0.999, 0.999)));
}

fn ign(p: vec2f) -> f32 {
  return fract(52.9829189 * fract(dot(p, vec2f(0.06711056, 0.00583715))));
}

fn sd_round_box(p: vec2f, b: vec2f, r: f32) -> f32 {
  let q = abs(p) - b + vec2f(r, r);
  return length(max(q, vec2f(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

fn shade(uv: vec2f) -> vec4f {
  let size = max(nsh.size, vec2f(1.0, 1.0));
  let inv = vec2f(1.0 / size.x, 1.0 / size.y);
  let px = uv * size;
  let half_size = size * 0.5;
  let corner_r = min(16.0, min(half_size.x, half_size.y));

  let sdf = sd_round_box(px - half_size, half_size, corner_r);
  let dist_in = max(-sdf, 0.0);
  let edge_t = 1.0 - smoothstep(0.0, 18.0, dist_in);
  let lens = edge_t * edge_t * uniforms.refract;
  let dir = normalize(uv - vec2f(0.5, 0.5) + vec2f(0.0001, 0.0001));
  let center_uv = uv - dir * lens * inv;

  let radius = max(uniforms.blur, 0.0);
  var accum = sample_clamped(center_uv);
  var total_w = 1.0;
  let golden = 2.39996323;
  let rot = ign(px) * 6.2831853;

  for (var i: i32 = 1; i <= 36; i = i + 1) {
    let fi = f32(i);
    let t = sqrt((fi - 0.5) / 36.0);
    let angle = fi * golden + rot;
    let offset = vec2f(cos(angle), sin(angle)) * (t * radius) * inv;
    let w = exp(-2.8 * t * t);
    accum += sample_clamped(center_uv + offset) * w;
    total_w += w;
  }

  let bg = accum / max(total_w, 0.0001);

  let luma = dot(bg.rgb, vec3f(0.2126, 0.7152, 0.0722));
  let lifted = clamp(mix(vec3f(luma), bg.rgb, uniforms.saturate), vec3f(0.0), vec3f(1.0));
  let backdrop = mix(uniforms.tint.rgb, lifted, clamp(bg.a, 0.0, 1.0));

  let tint_a = clamp(uniforms.tint.a * uniforms.tint_scale, 0.0, 0.92);
  var rgb = mix(backdrop, uniforms.tint.rgb, tint_a);

  let rim_band = 1.0 - smoothstep(0.0, 1.6, dist_in);
  let top_bias = 1.0 - smoothstep(0.0, size.y * 0.45, px.y);
  let bot_bias = 1.0 - smoothstep(0.0, size.y * 0.35, size.y - px.y);
  let rim_strength = rim_band * max(0.32, max(top_bias, bot_bias * 0.45)) * uniforms.rim.a;
  rgb = mix(rgb, uniforms.rim.rgb, rim_strength);

  return vec4f(rgb, 1.0);
}
`;

export type SurfaceHostProps = {
  ios?: { backdropMaterial?: BackdropMaterial };
  macos?: { backdrop?: MacOsBackdrop };
  windows?: { backdrop?: WindowsBackdrop };
};

export type SurfaceRender = {
  /** Whether a translucent backdrop (glass or system) is active on this surface. */
  translucent: boolean;
  /** Whether child surfaces should treat this layer as a nested translucent glass surface. */
  setsInsideTranslucent?: boolean;
  /** Active glass path when rendering translucent, or `"solid"` otherwise. */
  path: GlassPath;
  /** View style carrying corner curve, shadow, specular sheen and native glass / backdrop blur. */
  style: ViewStyle;
  /** Platform-specific native backdrop props (`ios`, `macos`, `windows`), kept opaque to component files. */
  hostProps?: SurfaceHostProps;
  /** Uniforms for `<Shader>` when `path === "shader"`. */
  shaderUniforms?: Record<string, ShaderUniform>;
};

function pickAppearance<T>(val: AppearanceValue<T> | undefined, mode: "light" | "dark"): T | undefined {
  if (val === undefined) return undefined;
  if (typeof val === "object" && val !== null && ("light" in val || "dark" in val)) {
    return val[mode];
  }
  return val as T;
}

function layerPaint(layer: Layer, mode: "light" | "dark"): { shadow?: string; border?: string; material: string } {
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
export function popupChromeProps(slot: "popover" | "menu" = "popover"): PopupChromeProps {
  const mode = modeKey();
  const paint = layerPaint("float", mode);
  const surface = resolveSurface({ layer: "float", host: "popup", slot, clarity: "regular" });
  const mot = currentMotion();
  const enter = mot.popupEnter;
  const spring = mot[enter.spring ?? "smooth"];
  const transition: ViewStyle = reduceMotion()
    ? { transitionProperty: "none", transitionDuration: 0 }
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
    popupStartingStyle: reduceMotion()
      ? undefined
      : { opacity: 0, ...(startTransform.length ? { transform: startTransform } : {}) },
    popupEndingStyle: reduceMotion()
      ? undefined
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
export function tooltipChromeProps(): TooltipChromeProps {
  const mode = modeKey();
  const ctl = currentControls();
  const inverse = ctl.tooltipSurface === "inverse";
  const paint = layerPaint("float", mode);
  const surface = resolveSurface({
    layer: "float",
    host: "popup",
    slot: "tooltip",
    clarity: "regular",
    solid: inverse,
  });
  const shadow = ctl.tooltipShadow?.[mode] ?? paint.shadow;
  const duration = currentMotion().tooltipDuration;
  const transition: ViewStyle = reduceMotion()
    ? { transitionProperty: "none", transitionDuration: 0 }
    : {
        transitionProperty: "opacity, transform",
        transitionDuration: duration,
        transitionTimingFunction: "ease-out",
      };
  const sheen = surface.translucent ? glassSheen(mode === "dark", "regular") : undefined;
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
    startingStyle: reduceMotion() ? undefined : { opacity: 0, transform: [{ scale: 0.95 }] },
    endingStyle: reduceMotion() ? undefined : { opacity: 0, transform: [{ scale: 0.96 }] },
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
export function modalChromeProps(): ModalChromeProps {
  const mode = modeKey();
  const ctl = currentControls();
  const paint = layerPaint("modal", mode);
  const surface = resolveSurface({
    layer: "modal",
    host: "view",
    slot: "sheet",
    clarity: "frosted",
    allowShader: false,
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
export function sheetChromeProps(side: "bottom" | "top" | "left" | "right"): SheetChromeProps {
  const mode = modeKey();
  const ctl = currentControls();
  const paint = layerPaint("modal", mode);
  const surface = resolveSurface({
    layer: "modal",
    host: "view",
    slot: "sheet",
    clarity: "frosted",
    allowShader: false,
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
export function toastChromeProps(): ToastChromeProps {
  const mode = modeKey();
  const paint = layerPaint("float", mode);
  const surface = resolveSurface({
    layer: "float",
    host: "view",
    slot: "toast",
    clarity: "regular",
    allowShader: false,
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

function claritySpec(clarity: GlassClarity): GlassClaritySpec {
  const base = GLASS_CLARITIES[clarity];
  const override = currentControls().glassClarities?.[clarity];
  return override ? { ...base, ...override } : base;
}

/** Multi-layer optical sheen read from theme data (`controls.glassSheen`). */
function glassSheen(dark: boolean, clarity: GlassClarity): string | undefined {
  const tier = clarity === "clear" ? currentControls().glassSheen?.clear : currentControls().glassSheen?.regular;
  return dark ? tier?.dark : tier?.light;
}

function combineShadow(sheen: string | undefined, drop: string | undefined): string | undefined {
  if (sheen && drop) return `${sheen}, ${drop}`;
  return sheen ?? drop;
}

function platformBackdrop(
  layer: Layer,
  spec: GlassClaritySpec,
  host: SurfaceHost,
  slot?: SurfaceSlot,
): SurfaceHostProps {
  return resolvePlatformBackdrop(platform.os, layer, spec, host, slot);
}

function blurFilterFor(spec: GlassClaritySpec, sat: number): string {
  return resolveBlurFilter(platform.os, spec, sat);
}

/**
 * Resolves how a `Surface` or built-in overlay on `layer` paints its backdrop, sheen, corner curve and shadow on the
 * current host.
 */
export function resolveSurface(options: ResolveSurfaceOptions): SurfaceRender {
  const {
    layer,
    host = "view",
    slot,
    clarity: clarityOverride,
    solid = false,
    interactive = false,
    elevation = true,
  } = options;
  const allowShader = options.allowShader ?? host === "view";
  const mode = modeKey();
  const dark = mode === "dark";
  const paint = layerPaint(layer, mode);
  const nested = InsideTranslucent();
  const requested = solid || nested ? "none" : paint.material;
  const dropShadow = elevation ? paint.shadow : undefined;

  const baseStyle: ViewStyle = {
    minWidth: 0,
    borderCurve: cornerCurve(),
    ...(dropShadow ? { boxShadow: dropShadow } : {}),
  };

  if (requested === "none") {
    return { translucent: false, setsInsideTranslucent: false, path: "solid", style: baseStyle };
  }

  if (layer === "base" && requested === "system") {
    if (windowBackdrop() !== "none") {
      return { translucent: true, setsInsideTranslucent: false, path: "native", style: baseStyle };
    }
    return { translucent: false, setsInsideTranslucent: false, path: "solid", style: baseStyle };
  }

  const clarity = clarityOverride ?? DEFAULT_LAYER_CLARITY[layer];
  const spec = claritySpec(clarity);
  const sat = dark ? spec.darkSat : spec.lightSat;
  const sheen = glassSheen(dark, clarity);
  const hostPath = glassPath({
    os: platform.os,
    version: platform.version,
    idiom: platform.idiom,
    shaders: shadersAvailable(),
    contrastHigh: isContrastHigh(),
  });

  if (requested === "glass") {
    const rawTint = readColor("glass-tint");
    const tunedTint = scaleColorAlpha(rawTint, spec.tintScale);
    if (hostPath === "native") {
      const effect =
        spec.nativeKind === "clear"
          ? interactive
            ? "clear interactive"
            : "clear"
          : interactive
            ? "regular interactive"
            : "regular";
      // Never emit `macos.backdrop` alongside `glassEffect`: on macOS an explicit backdrop overrides glassEffect.
      return {
        translucent: true,
        path: "native",
        style: {
          ...baseStyle,
          boxShadow: combineShadow(sheen, dropShadow),
          glassEffect: effect,
          ...(clarity === "clear" ? {} : { glassTintColor: tunedTint }),
          backdropFilter: blurFilterFor(spec, sat),
        },
      };
    }
    if (hostPath === "shader" && allowShader) {
      return {
        translucent: true,
        path: "shader",
        style: {
          ...baseStyle,
          boxShadow: combineShadow(sheen, dropShadow),
        },
        shaderUniforms: {
          tint: rawTint,
          rim: readColor("glass-rim"),
          blur: spec.blur,
          saturate: sat,
          tint_scale: spec.tintScale,
          refract: spec.refract,
        },
      };
    }
    if (hostPath === "blur" || (hostPath === "shader" && !allowShader)) {
      return {
        translucent: true,
        path: "blur",
        hostProps: platformBackdrop(layer, spec, host, slot),
        style: {
          ...baseStyle,
          boxShadow: combineShadow(sheen, dropShadow),
          backgroundColor: tunedTint,
          backdropFilter: blurFilterFor(spec, sat),
        },
      };
    }
    return { translucent: false, path: "solid", style: baseStyle };
  }

  if (hostPath === "native") {
    // Never emit `macos.backdrop` alongside `glassEffect`: on macOS an explicit backdrop overrides glassEffect.
    return {
      translucent: true,
      path: "native",
      style: {
        ...baseStyle,
        boxShadow: combineShadow(sheen, dropShadow),
        glassEffect: interactive ? "regular interactive" : "regular",
        backdropFilter: blurFilterFor(spec, sat),
      },
    };
  }
  const systemBlurHost =
    platform.os === "web" ||
    ((platform.os === "macos" || platform.os === "ios" || (platform.os === "windows" && host === "popup")) &&
      platform.idiom !== "terminal" &&
      !isContrastHigh());
  if (systemBlurHost) {
    return {
      translucent: true,
      path: "blur",
      hostProps: platformBackdrop(layer, spec, host, slot),
      style: {
        ...baseStyle,
        boxShadow: combineShadow(sheen, dropShadow),
        backgroundColor: scaleColorAlpha(readColor("glass-tint"), spec.tintScale),
        backdropFilter: blurFilterFor(spec, sat),
      },
    };
  }
  return { translucent: false, path: "solid", style: baseStyle };
}
