import { expect, test } from "bun:test";

import { writeDate } from "../components/core/date-pattern";

const day = new Date("2026-02-05");

test.each([
  ["M/d/yy", "en-US", "2/5/26"],
  ["dd.MM.y", "de-DE", "05.02.2026"],
  ["yyyy-MM-dd", "sv-SE", "2026-02-05"],
  ["d MMM yy", "en-GB", "5 Feb 26"],
  ["EEEE, d MMMM y", "en-GB", "Thursday, 5 February 2026"],
  ["y年M月d日 EEE", "zh-CN", "2026年2月5日 周四"],
  ["d MMMM y", "ru-RU", "5 февраля 2026"],
  ["LLLL y", "ru-RU", "февраль 2026"],
  ["d 'de' MMMM", "es-ES", "5 de febrero"],
  ["d.MM.yy 'г'.", "bg-BG", "5.02.26 г."],
  ["d ''yy", "en-US", "5 '26"],
  ["y G", "en-US", "2026 AD"],
])("%s in %s is %s", (pattern, locale, text) => {
  expect(writeDate(pattern, day, locale)).toBe(text);
});
