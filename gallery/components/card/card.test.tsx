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

test("1. stays distinct from the base background in dark appearance", async () => {
  const app = await fixture("shellui", "dark");
  const base = app.viewStyle("id:base")?.backgroundColor;
  const content = app.viewStyle("id:content")?.backgroundColor;
  expect(content).toBeDefined();
  expect(content).not.toBe(base);
});

test("2. has the theme's edge and card radius: light under Shell UI, a line under Apple and high contrast", async () => {
  const shell = await fixture("shellui");
  expect(shell.viewStyle("id:content")?.cornerRadii?.[0]).toBe(16);
  expect(shell.viewStyle("id:content")?.borderWidths?.[0] ?? 0).toBe(0);
  const apple = await fixture("apple");
  expect(apple.viewStyle("id:content")?.cornerRadii?.[0]).toBe(12);
  expect(apple.viewStyle("id:content")?.borderWidths?.[0]).toBeGreaterThan(0);
  const high = await fixture("shellui", "light", true);
  expect(high.viewStyle("id:content")?.borderWidths?.[0]).toBeGreaterThan(0);
});

test('3. bordered={false} and radius="none" remove the edge line and the rounding', async () => {
  const app = await fixture();
  expect(app.viewStyle("id:plain")?.borderWidths?.[0] ?? 0).toBe(0);
  expect(app.viewStyle("id:plain")?.cornerRadii?.[0] ?? 0).toBe(0);
});

test("4. class padding applies container spacing", async () => {
  const app = await fixture();
  expect(app.layout("id:content")?.height).toBeGreaterThan(32);
});

test("5. is solid paper under every theme and contrast", async () => {
  for (const [theme, contrastHigh] of [
    ["shellui", false],
    ["shellui", true],
    ["apple", false],
  ] as const) {
    // oxlint-disable-next-line no-await-in-loop -- one theme at a time
    const app = await fixture(theme, "light", contrastHigh);
    expect(String(app.viewStyle("id:content")?.backgroundColor)).toMatch(/^#[0-9a-f]{6}(ff)?$/i);
  }
});

test("6. under Shell UI it casts a soft shadow, under Apple none", async () => {
  const shadow = async (theme: string) => (await fixture(theme)).viewStyle("id:content")?.boxShadow ?? [];
  expect(await shadow("shellui")).not.toEqual([]);
  expect(await shadow("apple")).toEqual([]);
});
