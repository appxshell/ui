// The language of the app: its texts, built-in words and formats.

import { expect, open, test } from "nsh/test";

async function fixture(locale: string, languages = [locale]) {
  const app = await open("./language.fixture.tsx", { platform: "macos", locale, localeSettings: { languages } });
  await app.waitFor("id:search");
  return app;
}

test("1. words an app adds show in their language and win over the built-in ones", async () => {
  const [japanese, taiwanese] = await Promise.all([fixture("ja-JP"), fixture("zh-TW")]);
  expect(japanese.shows("label:Clear")).toBe(true);
  expect(taiwanese.shows("label:清除")).toBe(true);
  await Promise.all([japanese.press("id:add-words"), taiwanese.press("id:add-words")]);
  await Promise.all([japanese.waitFor("label:消去"), taiwanese.waitFor("label:清空")]);
});

test("2. the locale preference changes the whole app's language, and system follows the device again", async () => {
  const app = await fixture("en-US");
  await app.press("id:pick-chinese");
  await app.waitFor("text:locale zh-CN 中文");
  await app.waitFor("label:清除");
  await app.press("id:pick-system");
  await app.waitFor("text:locale en-US English");
  await app.waitFor("label:Clear");
});

test("3. another preference leaves the language an app set itself", async () => {
  const app = await fixture("en-US");
  await app.press("id:own-locale");
  await app.waitFor("text:locale zh-CN 中文");
  await app.press("id:pick-motion");
  await app.wait(50);
  expect(app.shows("text:locale zh-CN 中文")).toBe(true);
});
