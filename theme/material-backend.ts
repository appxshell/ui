// Which backend draws a material on a host (decision 0018), and which of the system's own materials stands in for it.

import {
  type DerivedGlassFace,
  type IosBackdropMaterial,
  isBaseMaterial,
  type MacOsBackdropMaterial,
  MATERIAL_REGISTRY,
  type MaterialBackend,
  type MaterialPath,
  type MaterialPreset,
  type MaterialSpec,
  type SurfaceHost,
  type SurfaceSlot,
} from "./material";

export type MaterialHost = {
  /** NSH's `platform.os`. */
  os: string;
  /** NSH's `platform.version`: the OS version, the API level on Android, "0.0" on the web. */
  version: string;
  /** NSH's `platform.idiom`. */
  idiom: string;
  /** NSH's `shadersAvailable()`. */
  shaders: boolean;
  /** The app's high contrast preference; NSH reports no system setting. */
  contrastHigh?: boolean;
};

/** The platform props that put a system material behind a view. */
export type PlatformBackdropSpec = {
  ios?: { backdropMaterial: IosBackdropMaterial };
  macos?: {
    backdrop: {
      material: MacOsBackdropMaterial;
      blending: "withinWindow" | "behindWindow";
      state?: "active";
    };
  };
  windows?: { backdrop: { material: "blur" } };
};

const major = (version: string) => Number.parseInt(version, 10) || 0;

/** Where NSH draws `glassEffect` natively: iOS 26, macOS 26 and Android 13 (API 33) and later. */
export function supportsNativeGlass({ os, version }: Pick<MaterialHost, "os" | "version">): boolean {
  if (os === "ios" || os === "macos") return major(version) >= 26;
  return os === "android" && major(version) >= 33;
}

/** Where NSH draws a `backdropFilter` blur: not on Linux, nor on Android before 12 (API 31). */
export function supportsCssBlur({ os, version }: Pick<MaterialHost, "os" | "version">): boolean {
  if (os === "android") return major(version) >= 31;
  return os === "ios" || os === "macos" || os === "windows" || os === "web";
}

/**
 * Whether the host OS provides a dedicated native platform backdrop (`NSVisualEffectView` on macOS, `UIBlurEffect` on
 * iOS, or `windows.backdrop: blur` on Windows popups) independent of CSS `backdropFilter`.
 */
function hasPlatformBackdrop(os: string, spec: MaterialSpec, host: SurfaceHost = "view"): boolean {
  if (os === "macos" || os === "ios") return true;
  return os === "windows" && host === "popup" && spec.windowsBlur;
}

/**
 * Resolves the effective rendering backend (`native`, `shader`, `css`, or `solid`) for one named material preset on the
 * current host.
 *
 * - Terminals and high contrast always degrade to `"solid"`.
 * - Explicit `backend` values select that backend when supported (`"native"` covers both Liquid Glass `glassEffect` and
 *   semantic OS backdrops like `NSVisualEffectView` / `UIBlurEffect` / Windows popup blur; `"css"` always renders pure
 *   cross-platform `backdropFilter` without platform backdrop hijacking).
 * - `"auto"` routes by material optics:
 *
 *   1. The system first: native glass, or the system material a derived face copies (`systemMaterial`). A theme can set
 *      `preferShader: true` in `ui.controls.materials` to put WGSL before it;
 *   2. Then CSS, before WGSL: a shader that reads its backdrop makes the system picture the page again on every frame in
 *      which something behind it moves (decision 0018). In a macOS window this also draws a derived face without a system
 *      material (decision 0014);
 *   3. Then WGSL, where CSS cannot blur, and solid where neither can draw.
 *
 * On native, a derived face draws its `system` material where the platform has one, then its `macosFill` in macOS, and
 * tinted `glassEffect` otherwise.
 */
export function resolveMaterialPath(
  preset: MaterialPreset,
  host: MaterialHost,
  options: {
    backend?: MaterialBackend;
    allowShader?: boolean;
    hostKind?: SurfaceHost;
    spec?: MaterialSpec;
    /** Whether the platform has the system material this face copies, which needs no Liquid Glass. */
    systemMaterial?: boolean;
  } = {},
): MaterialPath {
  const { backend = "auto", allowShader = true, hostKind = "view", spec = MATERIAL_REGISTRY[preset] } = options;
  if (host.idiom === "terminal" || host.contrastHigh) return "solid";

  const canNativeGlass = spec.nativeGlass !== "none" && supportsNativeGlass(host);
  const canPlatformBackdrop = hasPlatformBackdrop(host.os, spec, hostKind);
  const canNative = canNativeGlass || canPlatformBackdrop;
  const canShader = host.shaders && allowShader;
  const canCss = supportsCssBlur(host);

  if (backend === "native") return canNative ? "native" : canCss ? "css" : "solid";
  if (backend === "shader") return canShader ? "shader" : canCss ? "css" : "solid";
  if (backend === "css") return canCss ? "css" : "solid";

  if (spec.preferShader && canShader) return "shader";
  // Tinted system glass cannot hold a tone there: AppKit keeps only the alpha of the tint in a window without focus.
  const losesTint = host.os === "macos" && hostKind === "view" && !isBaseMaterial(preset) && !options.systemMaterial;
  if (canNativeGlass && !losesTint) return "native";
  // A popup, and a face that asks for no glass, take the platform's nearest backdrop instead.
  const nearest = options.systemMaterial || hostKind === "popup" || spec.nativeGlass === "none";
  if (canPlatformBackdrop && nearest) return "native";
  if (canCss) return "css";
  return canShader ? "shader" : "solid";
}

function macosMaterialFor(spec: MaterialSpec, slot?: SurfaceSlot): MacOsBackdropMaterial {
  if (slot === "menu") return "menu";
  if (slot === "popover") return "popover";
  if (slot === "tooltip") return "toolTip";
  if (slot === "sheet") return "sheet";
  if (slot === "toast") return "popover";
  return spec.macosMaterial;
}

/**
 * Pure platform backdrop selector for the CSS/platform blur backend. A derived face's `system` material wins over the
 * slot's and the preset's:
 *
 * - IOS: `ios.backdropMaterial` driven by the preset spec
 * - MacOS: semantic `NSVisualEffectMaterial`; a popup is a window of its own, so it uses `behindWindow` + `state:
 *   "active"`, and everything in a window uses `withinWindow`
 * - Windows: `{ backdrop: { material: "blur" } }` on popup hosts when `spec.windowsBlur` is enabled
 */
export function resolvePlatformBackdrop(
  os: string,
  spec: MaterialSpec,
  host: SurfaceHost,
  slot?: SurfaceSlot,
  system?: DerivedGlassFace["system"],
): PlatformBackdropSpec {
  if (os === "ios") {
    return { ios: { backdropMaterial: system?.ios ?? spec.iosMaterial } };
  }
  if (os === "macos") {
    const material = system?.macos ?? macosMaterialFor(spec, slot);
    return {
      macos: {
        backdrop:
          host === "popup"
            ? { material, blending: "behindWindow", state: "active" }
            : { material, blending: "withinWindow" },
      },
    };
  }
  if (os === "windows" && host === "popup" && spec.windowsBlur) {
    return { windows: { backdrop: { material: "blur" } } };
  }
  return {};
}
