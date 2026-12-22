// The built-in themes, and which of them users may choose. Ink is only the base the others build on
// (decision 0006); it resolves but is not offered.

import type { ThemeFile } from "./format";
import appleFile from "./themes/apple.theme.json";
import inkFile from "./themes/ink.theme.json";
import shellUiFile from "./themes/shellui.theme.json";

export const INK = inkFile as unknown as ThemeFile;
export const SHELL_UI = shellUiFile as unknown as ThemeFile;
export const APPLE = appleFile as unknown as ThemeFile;

/** Every built-in theme, for resolving `extends`. */
export const BUILT_INS: readonly ThemeFile[] = [INK, SHELL_UI, APPLE];

/** The built-in themes users and apps may choose. WinUI and Material join after M3. */
export const CHOOSABLE: readonly ThemeFile[] = [SHELL_UI, APPLE];

/**
 * The theme a platform gets when nobody chose one (Runtime resolution, step 1). Until the WinUI and Material themes
 * exist, Windows and Android get Shell UI.
 */
export function defaultTheme(os: "ios" | "android" | "macos" | "windows" | "linux" | "web"): ThemeFile {
  return os === "ios" || os === "macos" ? APPLE : SHELL_UI;
}
