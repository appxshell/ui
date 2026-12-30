// The language of the app and its reading direction. Switch and Progress mirror by a transform, which a headless layout does not
// show; they are looked at in the gallery with the Arabic locale.

import { type App, expect, open, test } from "nsh/test";

async function fixture(locale: string, languages = [locale]) {
  const app = await open("./language.fixture.tsx", { platform: "macos", locale, localeSettings: { languages } });
  await app.waitFor("id:search");
  return app;
}

/** The fixture after picking Arabic in it. */
async function arabic() {
  const app = await fixture("en-US");
  const before = app.layout("id:save")?.x;
  await app.press("id:pick-arabic");
  await app.waitUntil(() => app.layout("id:save")?.x !== before);
  return app;
}

/** The edges of a view, from the left. */
function edges(app: App, selector: string) {
  const box = app.layout(selector);
  if (!box) throw new Error(`${selector} is not laid out`);
  return { left: box.x, right: box.x + box.width };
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

test("4. picking a right-to-left language turns the layout around", async () => {
  const [ltr, rtl] = await Promise.all([fixture("en-US"), arabic()]);
  const field = edges(ltr, "id:search-container");
  expect(edges(rtl, "id:save").right).toBe(field.right - (edges(ltr, "id:save").left - field.left));
});

test("5. right to left, a button keeps the smaller room on the side of its icon", async () => {
  const [ltr, rtl] = await Promise.all([fixture("en-US"), arabic()]);
  const afterLabel = edges(ltr, "id:save").right - edges(ltr, "text:Save").right;
  expect(edges(rtl, "text:Save").left - edges(rtl, "id:save").left).toBe(afterLabel);
});

test("6. right to left, the plate of a segmented control is placed from the left, as it is measured", async () => {
  const apps = await Promise.all([fixture("en-US"), arabic()]);
  const [ltr, rtl] = apps.map((app) => edges(app, "id:side-plate").left - edges(app, "id:side").left);
  expect(rtl).toBe(ltr);
});

test("7. right to left, a time and the keys of a shortcut still read from left to right", async () => {
  const app = await arabic();
  expect(edges(app, "text:14").right <= edges(app, "text:30").left).toBe(true);
  expect(edges(app, "text:⌘").right <= edges(app, "text:K").left).toBe(true);
});
