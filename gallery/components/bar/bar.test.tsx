// Bar's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";

async function fixture(theme = "shellui", colorScheme: "light" | "dark" = "light", contrastHigh = false) {
  const app = await open("./bar.fixture.tsx", {
    storage: { theme, contrastHigh: String(contrastHigh) },
    platform: "macos",
    colorScheme,
  });
  await app.waitFor("text:Top bar");
  return app;
}

test("1. takes the theme's chrome material, and draws solid under high contrast", async () => {
  const translucent = (await fixture()).viewStyle("id:top");
  const solid = (await fixture("shellui", "light", true)).viewStyle("id:top");
  expect(solid?.backgroundColor).toBeDefined();
  expect(translucent?.backgroundColor).not.toBe(solid?.backgroundColor);
});

test("2. a solid docked bar draws its divider on the content side only", async () => {
  const app = await fixture("shellui", "light", true);
  // Widths are in top, right, bottom, left order.
  const top = app.viewStyle("id:top")?.borderWidths ?? [];
  expect(top[2]).toBeGreaterThan(0);
  expect([top[0], top[1], top[3]]).toEqual([0, 0, 0]);
  const left = app.viewStyle("id:left")?.borderWidths ?? [];
  expect(left[1]).toBeGreaterThan(0);
  expect([left[0], left[2], left[3]]).toEqual([0, 0, 0]);
});

test("3. a floating bar is rounded with the card radius; a docked bar is square", async () => {
  const app = await fixture("shellui", "light", true);
  expect(app.viewStyle("id:floating")?.cornerRadii?.[0]).toBe(16);
  expect(app.viewStyle("id:floating")?.borderWidths?.every((w) => w > 0)).toBe(true);
  expect(app.viewStyle("id:top")?.cornerRadii?.[0] ?? 0).toBe(0);
});

test("4. a bar inside a translucent bar draws solid", async () => {
  const nested = (await fixture()).viewStyle("id:nested")?.backgroundColor;
  expect(nested).toBeDefined();
});

test("5. ProgressiveBlur renders its edge-fading bands and foreground content", async () => {
  const app = await fixture();
  expect(app.shows("text:Progressive edge")).toBe(true);
  expect(app.layout("id:progressive-blur")?.height).toBeGreaterThan(20);
});

for (const [fill, contrastHigh] of [
  ["translucent", false],
  ["solid", true],
] as const) {
  test(`6. content made from a signal follows it (${fill})`, async () => {
    const app = await fixture("shellui", "light", contrastHigh);
    expect(app.shows("text:1 selected")).toBe(true);
    await app.press("id:select-more");
    await app.waitFor("text:2 selected");
    expect(app.shows("text:1 selected")).toBe(false);
  });
}

test("7. takes a cover of its own, and ignores the cover under high contrast", async () => {
  const app = await fixture();
  expect(app.viewStyle("id:covered")?.backgroundColor).toMatch(/^#[0-9a-f]{6}4d$/i);
  const solid = await fixture("shellui", "light", true);
  expect(solid.viewStyle("id:covered")).toEqual(solid.viewStyle("id:top"));
});
