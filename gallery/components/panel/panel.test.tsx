// Panel's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";
import type { PreferencesPatch } from "xshell-ui";

async function fixture(preferences: PreferencesPatch = {}, platform: "macos" | "windows" = "macos") {
  const app = await open("./panel.fixture.tsx", {
    storage: {
      // CSS paints a fill the tests can read; native glass leaves the color to the system.
      preferences: JSON.stringify({ theme: "shellui", material: { backend: "css" }, ...preferences }),
    },
    platform,
    height: 1200,
    colorScheme: "light",
  });
  await app.waitFor("text:Default");
  return app;
}

type App = Awaited<ReturnType<typeof fixture>>;
const drawn = (app: App, id: string) => JSON.stringify(app.viewStyle(`id:${id}`));
/** The color and opacity of a panel's fill. */
const fillOf = (app: App, id: string) => {
  const hex = /^(#[0-9a-f]{6})([0-9a-f]{2})?$/i.exec(String(app.viewStyle(`id:${id}`)?.backgroundColor));
  if (!hex?.[1]) throw new Error("no color: " + id);
  return { color: hex[1].toLowerCase(), alpha: Number.parseInt(hex[2] ?? "ff", 16) / 255 };
};

test("1. draws the material its caller names, and draws solid under high contrast", async () => {
  const app = await fixture();
  expect(drawn(app, "frost")).not.toBe(drawn(app, "glass"));
  const solid = await fixture({ contrast: "high" });
  const fill = solid.viewStyle("id:default")?.backgroundColor;
  expect(fill).toBeDefined();
  for (const id of ["frost", "frost-low", "glass", "glass-blur", "own-intensity", "tint", "clear"]) {
    expect(solid.viewStyle(`id:${id}`)?.backgroundColor).toEqual(fill);
  }
});

test("2. cover sets how much of the material's own color lies on what is behind", async () => {
  const app = await fixture();
  expect(fillOf(app, "frost-low").alpha).toBeCloseTo(0.2, 1);
  expect(fillOf(app, "frost-high").alpha).toBeCloseTo(0.9, 1);
});

test("3. an amount of its own leaves the system's material for a renderer that takes it", async () => {
  const app = await fixture({ material: { backend: "auto" } });
  const css = await fixture();
  for (const id of ["frost-low", "own-intensity", "tint", "glass-blur"]) expect(drawn(app, id)).toBe(drawn(css, id));
  expect(drawn(app, "linen-blur")).not.toBe(drawn(app, "linen"));
  expect(app.shows("text:Linen, own blur")).toBe(true);
});

test("4. a panel follows the intensity of its scope", async () => {
  const app = await fixture();
  expect(drawn(app, "scoped")).not.toBe(drawn(app, "glass"));
  expect(drawn(app, "scoped")).toBe(drawn(await fixture({ material: { backend: "css", intensity: 1 } }), "glass"));
});

test("5. a panel inside a translucent panel draws solid and ignores its cover", async () => {
  const nested = (await fixture()).viewStyle("id:nested")?.backgroundColor;
  expect(nested).toEqual((await fixture({ contrast: "high" })).viewStyle("id:nested")?.backgroundColor);
});

test("6. is rounded with the card radius unless told otherwise", async () => {
  const app = await fixture();
  expect(app.viewStyle("id:default")?.cornerRadii?.[0]).toBe(16);
  expect(app.viewStyle("id:square")?.cornerRadii?.[0] ?? 0).toBe(0);
});

test("7. content made from a signal follows it", async () => {
  const app = await fixture();
  await app.press("id:more");
  await app.waitFor("text:2 selected");
  expect(app.shows("text:1 selected")).toBe(false);
});

for (const [fill, preferences, sidebar] of [
  ["translucent", {}, [false, false, false, false]],
  ["solid", { contrast: "high" }, [false, true, false, false]],
] as const) {
  test(`8. docked to an edge it is square, and a bar has a divider on its content side (${fill})`, async () => {
    const app = await fixture(preferences);
    // Widths are in top, right, bottom, left order.
    const sides = (id: string) => (app.viewStyle(`id:${id}`)?.borderWidths ?? [0, 0, 0, 0]).map((width) => width > 0);
    expect(sides("top")).toEqual([false, false, true, false]);
    expect(sides("left")).toEqual([...sidebar]);
    expect(app.viewStyle("id:top")?.cornerRadii?.[0] ?? 0).toBe(0);
  });
}

test("9. docked or free it takes the theme's material for window chrome", async () => {
  const app = await fixture();
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("top")).toBe(fill("mist"));
  expect(fill("default")).toBe(fill("mist"));
});

test("9. under Apple a bar and a sidebar take the materials the system has for them", async () => {
  const app = await fixture({ theme: "apple" });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("top")).toBe(fill("frost"));
  expect(fill("default")).toBe(fill("frost"));
  expect(fill("left")).toBe(fill("linen"));
  expect(fill("left")).not.toBe(fill("top"));
});

test("10. an intensity of its own wins over that of its scope", async () => {
  const app = await fixture();
  expect(drawn(app, "own-intensity")).toBe(drawn(app, "scoped"));
  expect(drawn(app, "own-over-scope")).toBe(drawn(app, "scoped"));
});

test("11. tint sets the color of what covers, and cover alone its opacity", async () => {
  const app = await fixture();
  expect(fillOf(app, "tint").color).toBe(fillOf(app, "tint-only").color);
  expect(fillOf(app, "tint").color).not.toBe(fillOf(app, "frost").color);
  expect(fillOf(app, "tint").alpha).toBeCloseTo(0.5, 1);
  expect(fillOf(app, "tint-only").alpha).toBeCloseTo(fillOf(app, "frost").alpha, 1);
  expect(fillOf(app, "tint-token").color).toBe(fillOf(app, "primary").color);
  expect(drawn(app, "tint-invalid")).toBe(drawn(app, "frost"));
});

test("12. right on the window it shows the window's backdrop, and its own material where there is none", async () => {
  // WinUI's sidebar is a plain color, which shows whether the panel drew it.
  // On macOS the window has the nearest system material in place of Mica.
  for (const os of ["windows", "macos"] as const) {
    // oxlint-disable-next-line no-await-in-loop -- one platform at a time
    const native = await fixture({ theme: "winui", material: { backend: "auto" } }, os);
    expect(native.viewStyle("id:left")?.backgroundColor).toBeDefined();
    expect(native.viewStyle("id:over-window")?.backgroundColor).toBeUndefined();
    expect(drawn(native, "over-window-named")).toBe(drawn(native, "mist"));
  }
  // ui draws the materials itself, or the contrast is high: the window has no backdrop then.
  for (const preferences of [{ theme: "winui" }, { theme: "winui", contrast: "high" }] as const) {
    // oxlint-disable-next-line no-await-in-loop -- one set of preferences at a time
    const app = await fixture(preferences, "windows");
    expect(app.viewStyle("id:over-window")?.backgroundColor).toBeDefined();
    expect(drawn(app, "over-window")).toBe(drawn(app, "left"));
  }
});
