// The built-in themes, and which of them users may choose. Ink is only the base the others build on
// (decision 0006); it resolves but is not offered.

import type { ThemeFile } from "./format";
import appleFile from "./presets/apple.theme.json";
import inkFile from "./presets/ink.theme.json";
import materialFile from "./presets/material.theme.json";
import shellUiFile from "./presets/shellui.theme.json";
import winuiFile from "./presets/winui.theme.json";

export const INK = inkFile as unknown as ThemeFile;
export const SHELL_UI = shellUiFile as unknown as ThemeFile;
export const APPLE = appleFile as unknown as ThemeFile;
export const WINUI = winuiFile as unknown as ThemeFile;
export const MATERIAL = materialFile as unknown as ThemeFile;

/** Every built-in theme, for resolving `extends`. */
export const BUILT_INS: readonly ThemeFile[] = [INK, SHELL_UI, APPLE, WINUI, MATERIAL];

/** The built-in themes users and apps may choose. */
export const CHOOSABLE: readonly ThemeFile[] = [SHELL_UI, APPLE, WINUI, MATERIAL];

/** The theme a platform gets when nobody chose one (Runtime resolution, step 1). */
export function defaultTheme(os: "ios" | "android" | "macos" | "windows" | "linux" | "web"): ThemeFile {
  if (os === "ios" || os === "macos") return APPLE;
  if (os === "windows") return WINUI;
  if (os === "android") return MATERIAL;
  return SHELL_UI;
}
