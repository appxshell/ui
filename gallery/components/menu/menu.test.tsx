// Menu acceptance tests.

import { expect, open, test } from "nsh/test";

test("1. trigger opens menu and selecting an item runs onSelect and closes menu", async () => {
  const app = await open("./menu.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:menu-trigger");
  await app.press("id:menu-trigger");
  await app.waitFor("id:item-rename");
  expect(app.shows("text:⌘R")).toBe(true);
  await app.press("id:item-rename");
  await app.waitFor("text:chosen rename");
  await app.waitUntil(() => !app.shows("id:item-rename"));
});

test("2. disabled item refuses activation", async () => {
  const app = await open("./menu.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:menu-trigger");
  await app.press("id:menu-trigger");
  await app.waitFor("id:item-disabled");
  expect(app.enabled("id:item-disabled")).toBe(false);
});
