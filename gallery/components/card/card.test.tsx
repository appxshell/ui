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

test("2. draws an edge line and the theme's card radius", async () => {
  const shell = await fixture("shellui");
  expect(shell.viewStyle("id:content")?.cornerRadii?.[0]).toBe(16);
  expect(shell.viewStyle("id:content")?.borderWidths?.[0]).toBeGreaterThan(0);
  const apple = await fixture("apple");
  expect(apple.viewStyle("id:content")?.cornerRadii?.[0]).toBe(12);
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

test("5. is nearly opaque mica under Shell UI, solid under high contrast and under Apple", async () => {
  const fill = async (theme: string, contrastHigh: boolean) =>
    String((await fixture(theme, "light", contrastHigh)).viewStyle("id:content")?.backgroundColor);
  expect(await fill("shellui", false)).toMatch(/^#[0-9a-f]{6}f2$/i);
  expect(await fill("shellui", true)).toMatch(/^#[0-9a-f]{6}(ff)?$/i);
  expect(await fill("apple", false)).toMatch(/^#[0-9a-f]{6}(ff)?$/i);
});

test("6. a card inside a material is solid", async () => {
  const app = await fixture();
  expect(String(app.viewStyle("id:nested")?.backgroundColor)).toMatch(/^#[0-9a-f]{6}(ff)?$/i);
});

test("7. under Shell UI a card casts a soft shadow, but not in a material", async () => {
  const app = await fixture();
  const shadow = (id: string) => app.viewStyle(`id:${id}`)?.boxShadow ?? [];
  expect(shadow("content")).not.toEqual([]);
  expect(shadow("nested")).toEqual([]);
  expect((await fixture("apple")).viewStyle("id:content")?.boxShadow ?? []).toEqual([]);
});
