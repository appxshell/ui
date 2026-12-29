// What a surface asks for, settled before anything is drawn: which material, on which backend, with which amounts. Each
// backend draws the plan in a file of its own (`material-native.ts`, `material-css.ts`, `material-shader.ts`).

import {
  type BackdropMaterial,
  type MacOsBackdrop,
  platform,
  shadersAvailable,
  type ShaderUniform,
  type ViewStyle,
  type WindowsBackdrop,
} from "nsh";

import {
  type AppearanceValue,
  DERIVED_MATERIAL_RECIPES,
  type DerivedGlassFace,
  isBaseMaterial,
  type Layer,
  type Material,
  MATERIAL_REGISTRY,
  type MaterialPath,
  type MaterialPreset,
  type MaterialSpec,
  resolveMaterialIntensity,
  resolveMaterialPath,
  supportsCssBlur,
  type SurfaceHost,
  type SurfaceSlot,
  withBlur,
} from "../../theme";
import { formatOklch, parseColor, toOklch } from "../../theme/color";
import { cssGlassFace } from "../../theme/material-css";
import { seeThrough } from "../../theme/material-optics";
import { cornerCurve, modeKey, readColor, resolvePaint, setColorAlpha } from "./faces";
import { InsideTranslucent, materialSettings, type ScopedMaterial } from "./material-scope";
import { currentControls, currentLayers, isContrastHigh, type MaterialPreferences } from "./theme";

/** Options bag accepted by `resolveSurface()`. */
export type ResolveSurfaceOptions = {
  /** Which stacking layer this surface belongs to. */
  layer: Layer;
  /** A named material, or `"none"` for solid (default: the theme's material for the layer). */
  material?: Material;
  /** The settings of the `MaterialScope` around it. Dialog, Sheet, Toast and Tooltip pass none: they follow the app. */
  scope?: ScopedMaterial;
  /**
   * The surface's own thickness, before that of the scope. With this, `cover`, `tint` or `blur` ui draws the material
   * itself: the system's take no such settings.
   */
  intensity?: MaterialPreferences["intensity"];
  /**
   * How much of what lies behind is covered, `0..1`: a layer of the material's own color at that opacity takes the
   * place of the material's own veil. A `fill` brings its own opacity.
   */
  cover?: number;
  /**
   * Color of that layer, in place of the material's own: a CSS color or `var(--token)`. Its own alpha is ignored,
   * because `cover` sets the opacity; without a `cover` the layer is as dense as the material's veil.
   */
  tint?: string;
  /** Blur radius in points. */
  blur?: number;
  /**
   * Color of a control that is filled, as a `primary` or `destructive` button is (decision 0015): solid in the middle
   * and thinner at the edge, over the material.
   */
  fill?: string;
  /** Lay `fill` on evenly, for one that has no color to thin at the edge. */
  evenFill?: boolean;
  /** The host takes a style but no platform props, so a system material could not reach it. */
  styleOnly?: boolean;
  /**
   * The host is a single view without room for ui's blur, sheen or shader layers inside (default: a popup). CSS then
   * blurs on that view itself. Its look draws the edge line, so the material adds no rim of its own; on system glass,
   * which brings an edge, that line goes away.
   */
  singleView?: boolean;
  /**
   * Draw the bright rim of the material (default `true`). A surface docked to an edge goes without: its look draws one
   * line on the content side, and a rim would run along the window too.
   */
  rim?: boolean;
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

/** The platform props that put a system material behind a view. */
export type SurfaceHostProps = {
  ios?: { backdropMaterial?: BackdropMaterial };
  macos?: { backdrop?: MacOsBackdrop };
  windows?: { backdrop?: WindowsBackdrop };
};

export type SurfaceRender = {
  /** Whether a translucent backdrop (native, WGSL shader, or CSS blur) is active on this surface. */
  translucent: boolean;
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

/** A surface whose material, backend and amounts are settled. */
export type SurfacePlan = Required<
  Pick<ResolveSurfaceOptions, "host" | "cornerRadius" | "interactive" | "elevation" | "rim" | "singleView">
> &
  Pick<ResolveSurfaceOptions, "slot" | "fill"> & {
    path: Exclude<MaterialPath, "solid">;
    preset: MaterialPreset;
    /** The optics of the material at `intensity`, with the theme's and the caller's own values. */
    spec: MaterialSpec;
    intensity: MaterialPreferences["intensity"];
    dark: boolean;
    baseStyle: ViewStyle;
    /** Opacity of `fill` at the edge, as a share of what it has in the middle. */
    fillEdge: number;
    /** The layer's shadow, unless the surface has no elevation. */
    dropShadow?: string;
    /** The face of a derived material in this appearance. */
    face?: DerivedGlassFace;
    /** The CSS fill of that face, as dense as its WGSL face at `intensity`. */
    faceFill?: string;
    /** The layer of color that `cover` or `tint` asks for. */
    wash?: string;
    /** The material of this system that the face copies, which draws it without any color of ui's. */
    systemMaterial?: DerivedGlassFace["system"];
    /** On macOS, where the face copies none: a fill that holds the tone tinted glass loses, over the blur of another. */
    macosFill?: DerivedGlassFace["macosFill"];
  };

function pickAppearance<T>(val: AppearanceValue<T> | undefined, mode: "light" | "dark"): T | undefined {
  if (val === undefined) return undefined;
  if (typeof val === "object" && val !== null && ("light" in val || "dark" in val)) {
    return val[mode];
  }
  return val as T;
}

/** The material, its color, the shadow and the edge the theme gives a layer. */
export function layerPaint(
  layer: Layer,
  mode: "light" | "dark",
): { shadow?: string; border?: string; tint?: string; material: Material } {
  const settings = currentLayers()[layer];
  return {
    material: settings.material[mode],
    tint: resolvePaint(pickAppearance(settings.tint, mode)),
    shadow: pickAppearance(settings?.shadow, mode),
    border: resolvePaint(pickAppearance(settings?.border, mode)),
  };
}

/** The optics of a material with what the theme changes in them. */
function materialSpec(preset: MaterialPreset): MaterialSpec {
  const base = MATERIAL_REGISTRY[preset];
  const override = currentControls().materials?.[preset];
  return override ? { ...base, ...override } : base;
}

/**
 * What draws a material with amounts of its own, which the system's materials do not take: CSS, or WGSL where CSS
 * cannot blur.
 */
function adjustedBackend(backend: MaterialPreferences["backend"]): MaterialPreferences["backend"] {
  return backend === "css" || backend === "shader" ? backend : supportsCssBlur(platform) ? "css" : "shader";
}

export const clampCover = (cover: number) => Math.min(1, Math.max(0, cover));

/** Opacity of a role's color at the very edge of its glass, where it thins and lets the rim show. */
const ROLE_EDGE_ALPHA = 0.9;

/** How dense a `tint` lies on `glass-clear`, which has no veil of its own to take the density from. */
const CLEAR_TINT_COVER = 0.2;

/** A caller's color with its `var(--token)` resolved; undefined when it is no color, which leaves the material's own. */
function readTint(tint: string): string | undefined {
  const color = parseColor(tint, (name) => parseColor(readColor(name)));
  return color ? formatOklch(toOklch({ ...color, a: 1 })) : undefined;
}

/**
 * The layer of color that `cover` or `tint` asks for. What one of them leaves out comes from the material: its tone (on
 * a base one that of the solid layer) or the density of its veil.
 */
function washColor(
  options: ResolveSurfaceOptions,
  own: Pick<SurfacePlan, "preset" | "intensity" | "dark" | "face" | "faceFill"> & { tint: string | undefined },
): string | undefined {
  const { cover, fill, layer } = options;
  if (fill !== undefined || (cover === undefined && own.tint === undefined)) return undefined;
  const veil =
    own.preset === "glass-clear"
      ? CLEAR_TINT_COVER
      : (parseColor(own.faceFill ?? "")?.a ?? cssGlassFace(own.dark, own.intensity).a);
  return setColorAlpha(own.tint ?? own.face?.cssFill ?? readColor(`layer-${layer}-bg`), clampCover(cover ?? veil));
}

/**
 * Settles a surface: `"solid"` where it draws no material, because it asks for none, sits inside a translucent one, or
 * the host draws none.
 */
export function planSurface(options: ResolveSurfaceOptions): SurfacePlan | { path: "solid"; baseStyle: ViewStyle } {
  const { layer, host = "view", slot, cornerRadius = 12, interactive = false, elevation = true, rim = true } = options;
  const { fill } = options;
  const singleView = options.singleView ?? host === "popup";
  const mode = modeKey();
  const dark = mode === "dark";
  const paint = layerPaint(layer, mode);
  const dropShadow = elevation ? paint.shadow : undefined;
  const baseStyle: ViewStyle = {
    minWidth: 0,
    borderCurve: cornerCurve(cornerRadius),
    ...(dropShadow ? { boxShadow: dropShadow } : {}),
  };
  const preset = options.material ?? paint.material;
  if ((options.nested ?? InsideTranslucent()()) || preset === "none") return { path: "solid", baseStyle };

  const settings = materialSettings(options.scope);
  const intensity = options.intensity ?? settings.intensity;
  const ownSpec = resolveMaterialIntensity(preset, materialSpec(preset), intensity);
  const spec = options.blur === undefined ? ownSpec : withBlur(ownSpec, options.blur);
  // The theme colors the material of the layer, not another one that a surface on it asks for.
  const ownTint = options.tint ?? (options.material === undefined && fill === undefined ? paint.tint : undefined);
  const tint = ownTint === undefined ? undefined : readTint(ownTint);
  const adjusted =
    options.intensity !== undefined || options.cover !== undefined || options.blur !== undefined || tint !== undefined;

  const face = isBaseMaterial(preset) ? undefined : DERIVED_MATERIAL_RECIPES[preset].face[mode];
  // A system material takes no fill, so a control asks for glass instead.
  const system = fill !== undefined || options.styleOnly ? undefined : face;
  const systemMaterial =
    (platform.os === "macos" && system?.system?.macos) || (platform.os === "ios" && system?.system?.ios)
      ? system?.system
      : undefined;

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
      backend: adjusted ? adjustedBackend(settings.backend) : settings.backend,
      allowShader: options.allowShader ?? !singleView,
      hostKind: host,
      spec,
      systemMaterial: systemMaterial !== undefined,
    },
  );
  if (path === "solid") return { path, baseStyle };

  // The alpha of `cssFill` is what it has on `glass` at 50%.
  const faceFill =
    face && setColorAlpha(face.cssFill, 1 - seeThrough(1 - (parseColor(face.cssFill)?.a ?? 1), intensity));
  return {
    path,
    preset,
    spec,
    intensity,
    dark,
    host,
    slot,
    cornerRadius,
    interactive,
    elevation,
    rim,
    singleView,
    baseStyle,
    dropShadow,
    fill,
    fillEdge: options.evenFill ? 1 : ROLE_EDGE_ALPHA,
    face,
    faceFill,
    wash: washColor(options, { preset, intensity, dark, face, faceFill, tint }),
    systemMaterial,
    macosFill: platform.os === "macos" && !systemMaterial ? system?.macosFill : undefined,
  };
}

/** The theme's tint over glass, as dense as the material's veil. Dark appearance lets more through. */
export function veilTint({ spec, dark }: SurfacePlan): string {
  return setColorAlpha(readColor("glass-tint"), dark ? Math.min(0.84, spec.tintScale * 0.74) : spec.tintScale);
}
