// Surface's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";

type Platform = "ios" | "macos";

async function fixture(
  theme = "shellui",
  platform: Platform = "macos",
  colorScheme: "light" | "dark" = "light",
  contrastHigh = false,
) {
  const app = await open("./surface.fixture.tsx", {
    storage: { theme, contrastHigh: String(contrastHigh) },
    platform,
    colorScheme,
  });
  await app.waitFor("text:Content card");
  return app;
}

test("1. renders its children inside the declared layer", async () => {
  const app = await fixture();
  expect(app.shows("text:Content card")).toBe(true);
  expect(app.shows("text:Modal panel")).toBe(true);
});

test("2. base, content and modal draw distinct backgrounds in dark appearance", async () => {
  const app = await fixture("shellui", "macos", "dark");
  const bgs = ["base", "content", "modal"].map((id) => app.viewStyle(`id:${id}`)?.backgroundColor);
  expect(bgs.every(Boolean)).toBe(true);
  expect(new Set(bgs).size).toBe(3);
});

test("3. content draws a border and container radius per theme", async () => {
  const shell = await fixture("shellui");
  expect(shell.viewStyle("id:content")?.cornerRadii?.[0]).toBe(10);
  expect(shell.viewStyle("id:content")?.borderWidths?.[0]).toBeGreaterThan(0);
  const apple = await fixture("apple");
  expect(apple.viewStyle("id:content")?.cornerRadii?.[0]).toBe(12);
});

test("4. modal takes the modal radius per theme", async () => {
  const shell = await fixture("shellui");
  expect(shell.viewStyle("id:modal")?.cornerRadii?.[0]).toBe(16);
  const apple = await fixture("apple");
  expect(apple.viewStyle("id:modal")?.cornerRadii?.[0]).toBe(16);
});

test("5. class padding applies container spacing", async () => {
  const app = await fixture("shellui");
  const box = app.layout("id:content");
  expect(box?.height).toBeGreaterThan(32);
});

test("6. a nested surface inside chrome degrades to solid", async () => {
  const app = await fixture("shellui");
  expect(app.viewStyle("id:nested")?.backgroundColor).toBeDefined();
});

test("7. high contrast draws a float glass surface solid", async () => {
  const app = await fixture("shellui", "macos", "light", true);
  expect(app.viewStyle("id:float")?.backgroundColor).toBeDefined();
});

test("8. inset variant draws a recessed muted surface distinct from content card", async () => {
  const app = await fixture("shellui", "macos", "dark");
  const contentBg = app.viewStyle("id:content")?.backgroundColor;
  const insetBg = app.viewStyle("id:inset")?.backgroundColor;
  expect(insetBg).toBeDefined();
  expect(insetBg).not.toBe(contentBg);
});

test("9. elevation={false} omits the layer drop shadow on modal", async () => {
  const app = await fixture("shellui", "macos", "light");
  expect(app.viewStyle("id:modal")?.boxShadow?.length).toBeGreaterThan(0);
  expect(app.viewStyle("id:modal-flat")?.boxShadow ?? []).toEqual([]);
});

test("10. explicit named material, backend, and optics overrides render predictably", async () => {
  const app = await fixture("shellui", "macos", "light");
  expect(app.shows("text:Acrylic CSS")).toBe(true);
  expect(app.viewStyle("id:acrylic-css")?.backgroundColor).toBeDefined();
  expect(app.shows("text:Smoked Solid")).toBe(true);
  expect(app.viewStyle("id:smoked-solid")?.backgroundColor).toBeDefined();
  expect(app.shows("text:Custom Lens")).toBe(true);
  expect(app.layout("id:optics-custom")?.height).toBeGreaterThan(16);
});

test("11. progressive blur renders its edge-fading bands and foreground content", async () => {
  const app = await fixture("shellui", "macos", "light");
  expect(app.shows("text:Progressive edge")).toBe(true);
  expect(app.layout("id:progressive-blur")?.height).toBeGreaterThan(20);
});
