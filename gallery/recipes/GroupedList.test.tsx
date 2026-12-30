// Grouped list recipe: acceptance tests.

import { expect, open, test } from "nsh/test";

const fixture = async () => {
  const app = await open("./GroupedList.fixture.tsx", { platform: "macos", width: 480, height: 600 });
  await app.waitFor("id:host-0");
  return app;
};

test("1. only the rows in view are mounted, under their headings", async () => {
  const app = await fixture();
  expect(app.shows("text:Work")).toBe(true);
  expect(app.shows("text:Lab")).toBe(true);
  expect(app.shows("id:host-150")).toBe(false);
});

test("2. the chosen row stays the one chosen as rows are reused", async () => {
  const app = await fixture();
  await app.press("id:host-1");
  await app.waitUntil(() => app.accessibility("id:host-1")?.selected === true);
  await app.scroll("id:list", 900);
  await app.waitUntil(() => !app.shows("id:host-1"));
  await app.scroll("id:list", -900);
  await app.waitFor("id:host-1");
  expect(app.accessibility("id:host-1")?.selected).toBe(true);
  expect(app.accessibility("id:host-0")?.selected).not.toBe(true);
});

test("3. a row's menu removes that row", async () => {
  const app = await fixture();
  await app.press("id:more-1");
  await app.waitFor("text:Remove");
  await app.press("text:Remove");
  await app.waitUntil(() => !app.shows("id:host-1"));
  expect(app.shows("id:host-2")).toBe(true);
});

test("4. without items it says so", async () => {
  const app = await fixture();
  await app.press("id:clear");
  await app.waitFor("text:No hosts");
});

test("5. the focus moves to the row after the one removed", async () => {
  const app = await fixture();
  await app.press("id:more-1");
  await app.waitFor("text:Remove");
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitUntil(() => !app.shows("id:host-1") && !app.shows("text:Remove"));
  await app.keyboard.press("enter");
  await app.waitUntil(() => app.accessibility("id:host-2")?.selected === true);
});
