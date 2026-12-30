// Popover acceptance tests.

import { expect, open, test } from "nsh/test";

test("1. trigger opens popover with title, description and body", async () => {
  const app = await open("./popover.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:pop-trigger");
  expect(app.shows("text:Relay status")).toBe(false);
  await app.press("id:pop-trigger");
  await app.waitFor("text:Relay status");
  expect(app.shows("text:End-to-end encrypted tunnel")).toBe(true);
  expect(app.shows("text:Region: Tokyo")).toBe(true);
});

test("2. Escape dismisses an open popover", async () => {
  const app = await open("./popover.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:pop-trigger");
  await app.press("id:pop-trigger");
  await app.waitFor("text:Relay status");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Relay status"));
});

test("3. popover title is a level-2 heading", async () => {
  const app = await open("./popover.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:pop-trigger");
  await app.press("id:pop-trigger");
  await app.waitFor("text:Relay status");
  const title = app.accessibility("text:Relay status");
  expect(title?.role).toBe("header");
  expect(title?.level).toBe(2);
});

for (const platform of ["macos", "windows", "linux"] as const) {
  test(`4. onOpen can focus a field in a popover opened from the keyboard (${platform})`, async () => {
    const app = await open("./popover.fixture.tsx", { platform });
    await app.waitFor("id:find-trigger");
    await app.keyboard.press("tab");
    await app.keyboard.press("tab");
    await app.keyboard.press("enter");
    await app.waitFor("id:find-field");
    await app.keyboard.press("a");
    await app.waitUntil(() => app.value("id:find-field") === "a");
  });
}

test("5. without room below a popover goes above its trigger, and the app is told", async () => {
  const app = await open("./popover.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:side none");
  await app.press("id:low-trigger");
  await app.waitFor("text:side top");
  await app.wait(600);
  const body = app.layout("id:low-body");
  expect((body?.y ?? 0) + (body?.height ?? 0)).toBeLessThan(app.layout("id:low-trigger")?.y ?? 0);
});
