// How a layer's glass is drawn on this device (decision 0008, docs/design/tokens-and-themes.md, "Layers and
// materials"). Pure, so the checks run it outside an app; ui/core passes NSH's `platform` and
// `shadersAvailable()`.

/** `native`: NSH's `glassEffect`. `shader`: ui's glass shader over `sample_backdrop`. `blur`: `backdropFilter`. */
export type GlassPath = "native" | "shader" | "blur" | "solid";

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
