// How a layer's glass is drawn on this device (decision 0008, docs/design/tokens-and-themes.md, "Layers and
// materials"), plus the theme-owned clarity table mapping each clarity tier to its cross-platform parameters.
// Pure, so the checks run it outside an app; ui/core passes NSH's `platform` and `shadersAvailable()`.

import type { Layer } from "./format";

/** `native`: NSH's `glassEffect`. `shader`: ui's glass shader over `sample_backdrop`. `blur`: `backdropFilter`. */
export type GlassPath = "native" | "shader" | "blur" | "solid";

/** Optical glass clarity tiers shared across `Surface` and built-in overlays. */
export type GlassClarity = "clear" | "regular" | "frosted" | "bar";

/** IOS `UIBlurEffectStyle` names accepted by NSH `ios.backdropMaterial`. */
export type IosGlassMaterial = "ultraThin" | "thin" | "regular" | "thick" | "chrome";

/** MacOS `NSVisualEffectMaterial` names used by semantic surface slots. */
export type MacOsGlassMaterial =
  "titlebar" | "menu" | "popover" | "sidebar" | "headerView" | "sheet" | "hudWindow" | "toolTip";

/** Where a surface is hosted: `"view"` inside the main window, or `"popup"` in a separate popup window. */
export type SurfaceHost = "view" | "popup";

/** Semantic backdrop role mapped onto macOS `NSVisualEffectMaterial` and blending defaults. */
export type SurfaceSlot =
  "sidebar" | "titlebar" | "header" | "menu" | "popover" | "tooltip" | "sheet" | "toast" | "hud";

/** Pure platform backdrop descriptor consumed by `components/core/material.ts` for blur-path surfaces. */
export type PlatformBackdropSpec = {
  ios?: { backdropMaterial: IosGlassMaterial };
  macos?: {
    backdrop: {
      material: MacOsGlassMaterial;
      blending: "withinWindow" | "behindWindow";
      state?: "active";
    };
  };
  windows?: { backdrop: { material: "blur" } };
};

/** Cross-platform parameters for one optical glass clarity tier. Themes may override any field. */
export type GlassClaritySpec = {
  /** Blur radius in points for WGSL shader & non-iOS `backdropFilter` blur. */
  readonly blur: number;
  /** Saturation multiplier in light appearance. */
  readonly lightSat: number;
  /** Saturation multiplier in dark appearance (capped to prevent neon bleed). */
  readonly darkSat: number;
  /** Multiplier applied to `glass-tint` alpha channel. */
  readonly tintScale: number;
  /** Perimeter lens refraction strength in points for the WGSL optical glass shader. */
  readonly refract: number;
  /** NSH `glassEffect` base variant (`"clear"` or `"regular"`). */
  readonly nativeKind: "clear" | "regular";
  /** IOS `backdropMaterial` thickness paired with full-strength `blur(30px)`. */
  readonly iosMaterial: IosGlassMaterial;
};

/** Full-strength blur radius on iOS where NSH maps blur radius to `UIBlurEffect` intensity (30pt = 100%). */
export const IOS_BLUR_FULL_RADIUS = 30;

/** Default clarity tier chosen for each stacking layer when none is passed explicitly. */
export const DEFAULT_LAYER_CLARITY: Record<Layer, GlassClarity> = {
  base: "bar",
  content: "regular",
  chrome: "bar",
  modal: "frosted",
  float: "regular",
};

/** Theme-layer clarity parameter table; themes can override individual entries via `ui.controls.glassClarities`. */
export const GLASS_CLARITIES: Record<GlassClarity, GlassClaritySpec> = {
  clear: {
    blur: 5,
    lightSat: 1.75,
    darkSat: 1.32,
    tintScale: 0.25,
    refract: 5.0,
    nativeKind: "clear",
    iosMaterial: "ultraThin",
  },
  regular: {
    blur: 14,
    lightSat: 1.65,
    darkSat: 1.42,
    tintScale: 0.58,
    refract: 3.5,
    nativeKind: "regular",
    iosMaterial: "regular",
  },
  frosted: {
    blur: 22,
    lightSat: 1.7,
    darkSat: 1.42,
    tintScale: 0.85,
    refract: 2.0,
    nativeKind: "regular",
    iosMaterial: "thick",
  },
  bar: {
    blur: 18,
    lightSat: 1.45,
    darkSat: 1.38,
    tintScale: 0.78,
    refract: 2.0,
    nativeKind: "regular",
    iosMaterial: "chrome",
  },
};

export type GlassHost = {
  /** NSH's `platform.os`. */
  os: string;
  /** NSH's `platform.version`: the OS version, the API level on Android, "0.0" on the web. */
  version: string;
  /** NSH's `platform.idiom`. */
  idiom: string;
  /** NSH's `shadersAvailable()`. */
  shaders: boolean;
  /** The system's Increase Contrast setting. */
  contrastHigh?: boolean;
};

const major = (version: string) => Number.parseInt(version, 10) || 0;

/** Where NSH draws `glassEffect` itself: iOS 26, macOS 26 and Android 13 (API 33) and later. */
function nativeGlass({ os, version }: GlassHost): boolean {
  if (os === "ios" || os === "macos") return major(version) >= 26;
  return os === "android" && major(version) >= 33;
}

/** Where NSH draws a `backdropFilter` blur: not on Linux, nor on Android before 12 (API 31). */
function platformBlur({ os, version }: GlassHost): boolean {
  if (os === "android") return major(version) >= 31;
  return os === "ios" || os === "macos" || os === "windows" || os === "web";
}

/** The first way that works: the system's glass, ui's shader, a blur, then solid. */
export function glassPath(host: GlassHost): GlassPath {
  if (host.idiom === "terminal" || host.contrastHigh) return "solid";
  if (nativeGlass(host)) return "native";
  if (host.shaders) return "shader";
  return platformBlur(host) ? "blur" : "solid";
}

function macosMaterialFor(layer: Layer, slot?: SurfaceSlot): MacOsGlassMaterial {
  if (slot === "sidebar") return "sidebar";
  if (slot === "titlebar") return "titlebar";
  if (slot === "header") return "headerView";
  if (slot === "menu") return "menu";
  if (slot === "popover") return "popover";
  if (slot === "tooltip") return "toolTip";
  if (slot === "sheet") return "sheet";
  if (slot === "toast") return "popover";
  if (slot === "hud") return "hudWindow";
  if (layer === "chrome") return "headerView";
  if (layer === "modal") return "sheet";
  return "popover";
}

/**
 * Pure platform backdrop selector for the blur fallback path:
 *
 * - IOS: `ios.backdropMaterial` driven by clarity spec
 * - MacOS: semantic `NSVisualEffectMaterial`; `host === "popup"` and window-chrome slots (`sidebar`, `titlebar`) use
 *   `behindWindow` + `state: "active"`, while in-window panels use `withinWindow`
 * - Windows: `{ backdrop: { material: "blur" } }` on popup hosts only (in-window panels use window Mica or shader)
 */
export function resolvePlatformBackdrop(
  os: string,
  layer: Layer,
  spec: GlassClaritySpec,
  host: SurfaceHost,
  slot?: SurfaceSlot,
): PlatformBackdropSpec {
  if (os === "ios") {
    return { ios: { backdropMaterial: spec.iosMaterial } };
  }
  if (os === "macos") {
    const material = macosMaterialFor(layer, slot);
    const behindWindow = host === "popup" || slot === "sidebar" || slot === "titlebar";
    return {
      macos: {
        backdrop: behindWindow
          ? { material, blending: "behindWindow", state: "active" }
          : { material, blending: "withinWindow" },
      },
    };
  }
  if (os === "windows" && host === "popup") {
    return { windows: { backdrop: { material: "blur" } } };
  }
  return {};
}

/**
 * Pure `backdropFilter` expression for the active OS:
 *
 * - IOS: fixed `blur(30px)` (30pt = 100% UIBlurEffect intensity on NSH; thickness comes from `ios.backdropMaterial`)
 * - Other platforms: `blur(<spec.blur>px) saturate(<sat>%)`
 */
export function resolveBlurFilter(os: string, spec: GlassClaritySpec, saturate: number): string {
  if (os === "ios") return `blur(${IOS_BLUR_FULL_RADIUS}px)`;
  return `blur(${spec.blur}px) saturate(${Math.round(saturate * 100)}%)`;
}
