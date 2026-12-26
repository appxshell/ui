// The showcase's two languages, written side by side so each page is checked in both.

import { activeLocale } from "xshell-ui";

/** One string in Chinese and English. */
export type Copy = readonly [zh: string, en: string];

export const isChinese = () => activeLocale().startsWith("zh");

/** The string for the active locale; call it inside JSX so it follows the locale. */
export const t = (zh: string, en: string) => (isChinese() ? zh : en);

export const say = (copy: Copy) => t(copy[0], copy[1]);
