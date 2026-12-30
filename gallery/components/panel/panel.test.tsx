// Panel's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";
import type { PreferencesPatch } from "xshell-ui";

async function fixture(preferences: PreferencesPatch = {}) {
  const app = await open("./panel.fixture.tsx", {
    storage: { preferences: JSON.stringify({ theme: "shellui", ...preferences }) },
    platform: "macos",
    height: 1200,
    colorScheme: "light",
  });
  await app.waitFor("text:Default");
  return app;
}

type App = Awaited<ReturnType<typeof fixture>>;
const fill = (app: App, id: string) => app.viewStyle(`id:${id}`)?.backgroundColor ?? "";
/** The opacity of a `#rrggbbaa` color. */
const alpha = (color: string) => Number.parseInt(color.slice(7, 9) || "ff", 16) / 255;
/** Which sides have a line, in top, right, bottom, left order. */
const sides = (app: App, id: string) =>
  (app.viewStyle(`id:${id}`)?.borderWidths ?? [0, 0, 0, 0]).map((width) => width > 0);

test("1. free it lets a little of the page through, as a popup does, and docked much more", async () => {
  for (const theme of ["shellui", "apple"] as const) {
    // oxlint-disable-next-line no-await-in-loop -- one theme at a time
    const app = await fixture({ theme });
    expect(alpha(fill(app, "default-face"))).toBeCloseTo(0.86, 2);
    expect(alpha(fill(app, "top-face"))).toBeLessThan(0.8);
  }
  for (const theme of ["material", "winui"] as const)
    // oxlint-disable-next-line no-await-in-loop -- one theme at a time
    expect(alpha(fill(await fixture({ theme }), "default-face"))).toBe(1);
});

test("2. is solid under high contrast, also when glass was asked for", async () => {
  const app = await fixture({ contrast: "high" });
  for (const id of ["default", "top", "left", "glass"]) expect(alpha(fill(app, `${id}-face`))).toBe(1);
});

test("3. is rounded with the container radius unless told otherwise", async () => {
  const app = await fixture();
  expect(app.viewStyle("id:default")?.cornerRadii?.[0]).toBe(16);
  expect(app.viewStyle("id:square")?.cornerRadii?.[0] ?? 0).toBe(0);
});

test("4. content made from a signal follows it", async () => {
  const app = await fixture();
  await app.press("id:more");
  await app.waitFor("text:2 selected");
  expect(app.shows("text:1 selected")).toBe(false);
});

for (const [contrast, line] of [
  ["normal", false],
  ["high", true],
] as const) {
  test(`5. docked to an edge it is square, and a bar has a divider on its content side (${contrast} contrast)`, async () => {
    const app = await fixture({ contrast });
    expect(sides(app, "top")).toEqual([false, false, true, false]);
    expect(sides(app, "bottom")).toEqual([true, false, false, false]);
    // A sidebar stands out by its color, which high contrast takes away.
    expect(sides(app, "left")).toEqual([false, line, false, false]);
    expect(sides(app, "right")).toEqual([false, false, false, line]);
    expect(app.viewStyle("id:top")?.cornerRadii?.[0] ?? 0).toBe(0);
  });
}

test("6. as glass it draws one surface, and a docked one keeps its divider", async () => {
  const app = await fixture();
  expect(app.shows("id:glass-face")).toBe(false);
  expect(alpha(fill(app, "glass"))).toBeLessThan(0.95);
  expect(sides(app, "glass-top")).toEqual([false, false, true, false]);
});
