// Card's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";

async function fixture(theme = "shellui", colorScheme: "light" | "dark" = "light", contrastHigh = false) {
  const app = await open("./card.fixture.tsx", {
    storage: { theme, contrastHigh: String(contrastHigh) },
    platform: "macos",
    colorScheme,
  });
  await app.waitFor("text:Content card");
  return app;
}

test("1. stays opaque and distinct from the base background in dark appearance", async () => {
  const app = await fixture("shellui", "dark");
  const base = app.viewStyle("id:base")?.backgroundColor;
  const content = app.viewStyle("id:content")?.backgroundColor;
  expect(content).toBeDefined();
  expect(content).not.toBe(base);
});

test("2. draws an edge line and the theme's card radius", async () => {
  const shell = await fixture("shellui");
  expect(shell.viewStyle("id:content")?.cornerRadii?.[0]).toBe(10);
  expect(shell.viewStyle("id:content")?.borderWidths?.[0]).toBeGreaterThan(0);
  const apple = await fixture("apple");
  expect(apple.viewStyle("id:content")?.cornerRadii?.[0]).toBe(12);
});

test("3. the inset variant draws a recessed well distinct from the default card", async () => {
  const app = await fixture("shellui", "dark");
  const inset = app.viewStyle("id:inset")?.backgroundColor;
  expect(inset).toBeDefined();
  expect(inset).not.toBe(app.viewStyle("id:content")?.backgroundColor);
});

test('4. bordered={false} and radius="none" remove the edge line and the rounding', async () => {
  const app = await fixture();
  expect(app.viewStyle("id:plain")?.borderWidths?.[0] ?? 0).toBe(0);
  expect(app.viewStyle("id:plain")?.cornerRadii?.[0] ?? 0).toBe(0);
});

test("5. class padding applies container spacing", async () => {
  const app = await fixture();
  expect(app.layout("id:content")?.height).toBeGreaterThan(32);
});
