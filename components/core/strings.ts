// The built-in interface words, handed to `nsh/i18n` under `xshell-ui.` keys, and the announcement of errors.

import { announce, computed, effect, keymap, platform } from "nsh";
import { addTranslations, availableLocales } from "nsh/i18n";

import en from "./locales/en.json";
import zhHant from "./locales/zh-Hant.json";
import zh from "./locales/zh.json";

type Words = typeof en;

/** The words that take values; every other one takes none. */
type WordValues = {
  "xshell-ui.remove": { label: string | number };
  "xshell-ui.slide": { n: string | number };
  "xshell-ui.slideOf": { n: string | number; count: string | number; label: string | number };
  "xshell-ui.morePeople": { n: string | number };
};

type WordTranslations = {
  [Key in keyof Words]: Key extends keyof WordValues ? WordValues[Key] : object;
};

declare module "nsh/i18n" {
  // oxlint-disable-next-line typescript/no-empty-object-type -- only an interface merges into the one of nsh
  interface Translations extends WordTranslations {}
}

/** Tags written in Traditional Chinese that `t` does not look up under `zh-Hant`. */
const TRADITIONAL_REGIONS = ["zh-TW", "zh-HK", "zh-MO"];

/** The words for a BCP-47 tag, or undefined where ui has none in its language. */
function wordsFor(tag: string): Words | undefined {
  const [language, ...subtags] = tag.split("-");
  if (language === "en") return en;
  if (language !== "zh") return undefined;
  return subtags.some((subtag) => /^(hant|tw|hk|mo)$/i.test(subtag)) ? zhHant : zh;
}

/**
 * The words of ui by the tags to add them under. `t` shows the first of the user's languages that has any words, so ui
 * adds its own only in the languages of the app: more of them would take the app's text to a language it does not have.
 * An app without translations shows ui in every language ui has.
 */
function wordsToAdd(app: readonly string[]): Record<string, Words> {
  const tags = app.length > 0 ? [...app] : ["en", "zh", "zh-Hant"];
  if (tags.includes("zh-Hant")) tags.push(...TRADITIONAL_REGIONS);
  // Without English to fall back to, a language ui does not have would show the key.
  const fallback = tags.includes("en") ? undefined : en;
  return Object.fromEntries(
    tags.flatMap((tag) => {
      const words = wordsFor(tag) ?? fallback;
      return words ? [[tag, words]] : [];
    }),
  );
}

addTranslations(wordsToAdd(availableLocales()));

/** Keys in `nsh/keymap` notation as the platform writes them: `"mod+k"` is `⌘K` or `Ctrl+K`. */
export const shortcutLabel = (keys: string) => keymap.label(keys);

/**
 * Has the screen reader read an error as it appears and as it changes. Goes with `role="alert"`, which macOS and the
 * Web read by themselves; the other platforms need the announcement. Without text it says nothing.
 */
export function announceAlert(text: () => string | undefined): void {
  if (platform.os === "macos" || platform.os === "web") return;
  // The text is often worked out from what is typed: only a different one is read again, not every keystroke.
  const current = computed(text);
  effect(() => {
    const message = current();
    if (message) announce(message);
  });
}
