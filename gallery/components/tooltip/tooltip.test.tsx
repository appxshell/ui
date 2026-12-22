// Tooltip acceptance tests.

import { expect, open, test } from "nsh/test";

test("1. controlled open displays hint label and shortcut", async () => {
  const app = await open("./tooltip.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:toggle-tip");
  expect(app.shows("text:Copy SSH command")).toBe(false);
  await app.press("id:toggle-tip");
  await app.waitFor("text:Copy SSH command");
  expect(app.shows("text:⌘C")).toBe(true);
});

test("2. disabled tooltip does not render its hint", async () => {
  const app = await open("./tooltip.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:toggle-tip");
  expect(app.shows("text:Hidden hint")).toBe(false);
});
