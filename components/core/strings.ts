// Built-in interface words, localised from the active locale preference.

import { activeLocale } from "./theme";

export type UiStringKey =
  | "close"
  | "dismiss"
  | "notifications"
  | "clear"
  | "clearSelection"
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
  | "time";

type UiStringLocale = "en" | "zh-Hans" | "zh-Hant";

const STRINGS: Record<UiStringKey, Record<UiStringLocale, string>> = {
  close: { en: "Close", "zh-Hans": "关闭", "zh-Hant": "關閉" },
  dismiss: { en: "Dismiss", "zh-Hans": "关闭", "zh-Hant": "關閉" },
  notifications: { en: "Notifications", "zh-Hans": "通知", "zh-Hant": "通知" },
  clear: { en: "Clear", "zh-Hans": "清除", "zh-Hant": "清除" },
  clearSelection: { en: "Clear selection", "zh-Hans": "清除选择", "zh-Hant": "清除選擇" },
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
};

function uiStringLocale(tag: string): UiStringLocale {
  const normalized = tag.toLowerCase();
  if (!/^zh(?:$|[-_])/.test(normalized)) return "en";
  if (/(?:^|[-_])hant(?:$|[-_])/.test(normalized)) return "zh-Hant";
  if (/(?:^|[-_])(tw|hk|mo)(?:$|[-_])/.test(normalized)) return "zh-Hant";
  return "zh-Hans";
}

export function uiString(key: UiStringKey): string {
  return STRINGS[key][uiStringLocale(activeLocale())];
}
