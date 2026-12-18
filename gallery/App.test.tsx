// The gallery opens and switches theme, accent and appearance without errors.

import { expect, open, test } from "nsh/test";

test("the gallery switches theme, accent and appearance", async () => {
  const app = await open("./App.tsx", { platform: "macos" });
  await app.waitFor("text:Save");
  await app.press("role:button[Apple]");
  await app.press("role:button[DSH Shell color]");
  await app.waitFor("text:No product color");
  await app.press("role:button[Dark]");
  await app.waitFor("text:Light");
  expect(app.shows("text:3 unread")).toBe(true);
});
