// Separator's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";

async function fixture(theme = "shellui") {
  const app = await open("./separator.fixture.tsx", { storage: { theme }, platform: "macos" });
  await app.waitFor("text:Above");
  return app;
}

test("1. renders a visible hairline divider", async () => {
  const app = await fixture();
  expect(app.viewStyle("id:horizontal")?.backgroundColor).toBeDefined();
});

test("2. horizontal separator spans width with hairline height", async () => {
  const shell = await fixture("shellui");
  const box = shell.layout("id:horizontal");
  expect(box?.height).toBe(1);
  expect(box?.width ?? 0).toBeGreaterThan(20);
  // A hairline under 1 pt snaps to 1 device pixel on 1x headless hosts (tokens-and-themes.md).
  const apple = await fixture("apple");
  const appleH = apple.layout("id:horizontal")?.height ?? 0;
  expect(appleH).toBeGreaterThan(0);
  expect(appleH).toBeLessThanOrEqual(1);
});

test("3. vertical separator takes hairline width", async () => {
  const app = await fixture();
  const box = app.layout("id:vertical");
  expect(box?.width).toBe(1);
  expect(box?.height ?? 0).toBeGreaterThan(0);
});
