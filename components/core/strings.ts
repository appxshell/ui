// Built-in interface words, in the first of the user's languages ui has, and the announcement of errors.

import { announce, computed, effect, keymap, localeSettings, platform, signal } from "nsh";

import { currentPreferences } from "./theme";

/** A built-in interface word. */
export type UiStringKey =
  | "cancel"
  | "close"
  | "dismiss"
  | "notifications"
  | "clear"
  | "clearSelection"
  | "showPassword"
  | "hidePassword"
  | "search"
  | "select"
  | "noMatches"
  | "loading"
  | "sheet"
  | "pressShortcut"
  | "chooseDate"
  | "chooseDateTime"
  | "previousMonth"
  | "nextMonth"
  | "time"
  | "remove"
  | "resize"
  | "previousSlide"
  | "nextSlide"
  | "chooseSlide"
  | "slide"
  | "slideOf"
  | "shade"
  | "hue"
  | "opacity"
  | "colorValue"
  | "colorFormat"
  | "red"
  | "green"
  | "blue"
  | "saturation"
  | "lightness"
  | "brightness"
  | "chroma"
  | "pickFromScreen"
  | "morePeople";

/** Interface words of one language; one left out shows in English. `{name}` in a word stays as it is in English. */
export type UiStrings = Partial<Record<UiStringKey, string>>;

type UiStringLocale = "en" | "zh-Hans" | "zh-Hant";

const STRINGS: Record<UiStringKey, Record<UiStringLocale, string>> = {
  cancel: { en: "Cancel", "zh-Hans": "取消", "zh-Hant": "取消" },
  close: { en: "Close", "zh-Hans": "关闭", "zh-Hant": "關閉" },
  dismiss: { en: "Dismiss", "zh-Hans": "关闭", "zh-Hant": "關閉" },
  notifications: { en: "Notifications", "zh-Hans": "通知", "zh-Hant": "通知" },
  clear: { en: "Clear", "zh-Hans": "清除", "zh-Hant": "清除" },
  clearSelection: { en: "Clear selection", "zh-Hans": "清除选择", "zh-Hant": "清除選擇" },
  showPassword: { en: "Show password", "zh-Hans": "显示密码", "zh-Hant": "顯示密碼" },
  hidePassword: { en: "Hide password", "zh-Hans": "隐藏密码", "zh-Hant": "隱藏密碼" },
  search: { en: "Search…", "zh-Hans": "搜索…", "zh-Hant": "搜尋…" },
  select: { en: "Select…", "zh-Hans": "选择…", "zh-Hant": "選擇…" },
  noMatches: { en: "No matches", "zh-Hans": "无匹配项", "zh-Hant": "無符合項目" },
  loading: { en: "Loading", "zh-Hans": "加载中", "zh-Hant": "載入中" },
  sheet: { en: "Sheet", "zh-Hans": "抽屉", "zh-Hant": "抽屜" },
  pressShortcut: { en: "Press shortcut…", "zh-Hans": "按下快捷键…", "zh-Hant": "按下快速鍵…" },
  chooseDate: { en: "Choose date…", "zh-Hans": "选择日期…", "zh-Hant": "選擇日期…" },
  chooseDateTime: { en: "Choose date and time…", "zh-Hans": "选择日期和时间…", "zh-Hant": "選擇日期和時間…" },
  previousMonth: { en: "Previous month", "zh-Hans": "上个月", "zh-Hant": "上個月" },
  nextMonth: { en: "Next month", "zh-Hans": "下个月", "zh-Hant": "下個月" },
  time: { en: "Time", "zh-Hans": "时间", "zh-Hant": "時間" },
  remove: { en: "Remove {label}", "zh-Hans": "移除{label}", "zh-Hant": "移除{label}" },
  resize: { en: "Resize panels", "zh-Hans": "调整面板大小", "zh-Hant": "調整面板大小" },
  previousSlide: { en: "Previous slide", "zh-Hans": "上一张", "zh-Hant": "上一張" },
  nextSlide: { en: "Next slide", "zh-Hans": "下一张", "zh-Hant": "下一張" },
  chooseSlide: { en: "Choose a slide", "zh-Hans": "选择幻灯片", "zh-Hant": "選擇投影片" },
  slide: { en: "Slide {n}", "zh-Hans": "第 {n} 张", "zh-Hant": "第 {n} 張" },
  slideOf: {
    en: "{n} of {count}: {label}",
    "zh-Hans": "第 {n} 张，共 {count} 张：{label}",
    "zh-Hant": "第 {n} 張，共 {count} 張：{label}",
  },
  shade: { en: "Saturation and brightness", "zh-Hans": "饱和度和亮度", "zh-Hant": "飽和度和亮度" },
  hue: { en: "Hue", "zh-Hans": "色相", "zh-Hant": "色相" },
  opacity: { en: "Opacity", "zh-Hans": "不透明度", "zh-Hant": "不透明度" },
  colorValue: { en: "Color value", "zh-Hans": "颜色值", "zh-Hant": "顏色值" },
  colorFormat: { en: "Color format", "zh-Hans": "颜色格式", "zh-Hant": "顏色格式" },
  red: { en: "Red", "zh-Hans": "红", "zh-Hant": "紅" },
  green: { en: "Green", "zh-Hans": "绿", "zh-Hant": "綠" },
  blue: { en: "Blue", "zh-Hans": "蓝", "zh-Hant": "藍" },
  saturation: { en: "Saturation", "zh-Hans": "饱和度", "zh-Hant": "飽和度" },
  lightness: { en: "Lightness", "zh-Hans": "明度", "zh-Hant": "明度" },
  brightness: { en: "Brightness", "zh-Hans": "亮度", "zh-Hant": "亮度" },
  chroma: { en: "Chroma", "zh-Hans": "彩度", "zh-Hant": "彩度" },
  pickFromScreen: { en: "Pick a color from the screen", "zh-Hans": "从屏幕取色", "zh-Hant": "從螢幕取色" },
  morePeople: { en: "{n} more", "zh-Hans": "另外 {n} 人", "zh-Hant": "另外 {n} 人" },
};

const wordsIn = (language: UiStringLocale): UiStrings =>
  Object.fromEntries(Object.entries(STRINGS).map(([key, word]) => [key, word[language]]));

const BUILT_IN: Readonly<Record<UiStringLocale, UiStrings>> = {
  en: wordsIn("en"),
  "zh-Hans": wordsIn("zh-Hans"),
  "zh-Hant": wordsIn("zh-Hant"),
};

/** The built-in language a BCP-47 tag asks for, or undefined where ui has no words in it. */
function uiStringLocale(tag: string): UiStringLocale | undefined {
  const normalized = tag.toLowerCase();
  if (/^en(?:$|[-_])/.test(normalized)) return "en";
  if (!/^zh(?:$|[-_])/.test(normalized)) return undefined;
  if (/(?:^|[-_])hant(?:$|[-_])/.test(normalized)) return "zh-Hant";
  if (/(?:^|[-_])(tw|hk|mo)(?:$|[-_])/.test(normalized)) return "zh-Hant";
  return "zh-Hans";
}

const normalizeTag = (tag: string) => tag.toLowerCase().replaceAll("_", "-");

/** The words apps added, by lower-case language tag. */
const added = signal<Readonly<Record<string, UiStrings>>>({});

/**
 * Adds interface words in languages ui does not have, or replaces some of its own, by BCP-47 tag. Words of a language
 * already there stay unless given again. Components that show them follow.
 */
export function addUiStrings(words: Readonly<Record<string, UiStrings>>): void {
  added.update((before) => {
    const next = { ...before };
    for (const [tag, strings] of Object.entries(words)) {
      const key = normalizeTag(tag);
      next[key] = { ...next[key], ...strings };
    }
    return next;
  });
}

/** The words for a tag, nearest first: added for the tag itself or a shorter one, then built in. */
function wordsFor(tag: string): readonly UiStrings[] {
  const builtIn = uiStringLocale(tag);
  const subtags = normalizeTag(tag).split("-");
  const tags = subtags.map((_, i) => subtags.slice(0, subtags.length - i).join("-"));
  // `zh-TW` reads what was added for `zh-Hant` before what was added for `zh`.
  if (builtIn && !tags.includes(normalizeTag(builtIn))) tags.splice(-1, 0, normalizeTag(builtIn));
  const found = tags.flatMap((key) => added()[key] ?? []);
  return builtIn ? [...found, BUILT_IN[builtIn]] : found;
}

/**
 * The words of the language picked in the app, or of the first of the user's languages there are any in; then English.
 * `localeSettings().languages` stays the device's list after `setLocale`, so the picked one is read from the
 * preferences.
 */
const activeWords = computed((): readonly UiStrings[] => {
  const english = wordsFor("en");
  const picked = currentPreferences().locale;
  for (const tag of [...(picked === "system" ? [] : [picked]), ...localeSettings().languages]) {
    const found = wordsFor(tag);
    if (found.length > 0) return [...found, ...english];
  }
  return english;
});

/** The word in the app's language, with `{name}` in it replaced by `params.name`. */
export function uiString(key: UiStringKey, params: Readonly<Record<string, string | number>> = {}): string {
  const word = activeWords().find((words) => words[key] !== undefined)?.[key] ?? STRINGS[key].en;
  return word.replaceAll(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? ""));
}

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
