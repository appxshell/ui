// Badge's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";

async function fixture(theme = "shellui") {
  const app = await open("./badge.fixture.tsx", { storage: { theme }, platform: "macos" });
  await app.waitFor("text:Draft");
  return app;
}

test("1. displays its label text", async () => {
  const app = await fixture();
  expect(app.shows("text:Direct · 12 ms")).toBe(true);
  expect(app.shows("text:Offline")).toBe(true);
});

test("2. semantic tones draw distinct subtle fills", async () => {
  const app = await fixture();
  const fills = ["neutral", "info", "success", "warning", "destructive"].map(
    (id) => app.viewStyle(`id:${id}`)?.backgroundColor,
  );
  expect(new Set(fills).size).toBe(5);
});

test("3. follows theme corner radii (Shell UI 12px, Apple pill, WinUI 4px)", async () => {
  const shell = await fixture("shellui");
  expect(shell.viewStyle("id:neutral")?.cornerRadii?.[0]).toBe(12);
  const apple = await fixture("apple");
  expect(apple.viewStyle("id:neutral")?.cornerRadii?.[0] ?? 0).toBeGreaterThanOrEqual(999);
  const winui = await fixture("winui");
  expect(winui.viewStyle("id:neutral")?.cornerRadii?.[0]).toBe(4);
});
