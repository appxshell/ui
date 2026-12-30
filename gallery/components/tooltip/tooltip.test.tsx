// Tooltip acceptance tests.

import { expect, open, test } from "nsh/test";

test("1. controlled open displays hint label and shortcut", async () => {
  const app = await open("./tooltip.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:toggle-tip");
  expect(app.shows("text:Copy SSH command")).toBe(false);
  await app.press("id:toggle-tip");
  await app.waitFor("text:Copy SSH command");
  expect(app.shows("label:⌘C")).toBe(true);
  expect(app.shows("text:C")).toBe(true);
});

test("2. disabled tooltip does not render its hint", async () => {
  const app = await open("./tooltip.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:toggle-tip");
  expect(app.shows("text:Hidden hint")).toBe(false);
});

test("3. custom content made from a signal follows it while shown", async () => {
  const app = await open("./tooltip.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:toggle-tip");
  await app.press("id:toggle-tip");
  await app.waitFor("text:12 ms");
  await app.press("id:measure");
  await app.waitFor("text:34 ms");
  expect(app.shows("text:12 ms")).toBe(false);
});
