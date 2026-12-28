// Every single-line control is exactly as tall as `control-md`, its border included, so controls placed in one row
// line up. The numbers are the pointer, compact and touch values of docs/design/tokens-and-themes.md and of each theme file.

import { expect, open, test } from "nsh/test";

const HEIGHTS = {
  shellui: { comfortable: 32, compact: 24, touch: 44 },
  apple: { comfortable: 28, compact: 24, touch: 44 },
  winui: { comfortable: 32, compact: 24, touch: 40 },
  material: { comfortable: 32, compact: 24, touch: 40 },
} as const;

const CONTROLS = [
  "button-primary",
  "button-secondary",
  "button-ghost",
  "button-destructive",
  "button-icon",
  "icon-button",
  "toggle",
  "toggle-pressed",
  "toggle-ghost",
  "group",
  "group-soft",
  "segmented",
  "text-field-container",
  "select",
  "date",
  "time-container",
  "shortcut-container",
] as const;

async function fixture(theme: string, density: string, contrast = "normal", platform: "macos" | "ios" = "macos") {
  const app = await open("./control-height.fixture.tsx", { storage: { theme, density, contrast }, platform });
  await app.waitFor("id:shortcut");
  return app;
}

async function heights(theme: string, density: string, contrast: string) {
  const app = await fixture(theme, density, contrast);
  return Object.fromEntries(CONTROLS.map((id) => [id, app.layout(`id:${id}`)?.height]));
}

for (const [theme, sizes] of Object.entries(HEIGHTS)) {
  for (const [density, height] of Object.entries(sizes)) {
    for (const contrast of ["normal", "high"]) {
      test(`${theme}, ${density} density, ${contrast} contrast: every control is ${height} tall`, async () => {
        expect(await heights(theme, density, contrast)).toEqual(Object.fromEntries(CONTROLS.map((id) => [id, height])));
      });
    }
  }
}

/** Height of a single-line list row and of a menu row. */
const ROWS: Record<string, Record<string, readonly number[]>> = {
  shellui: { comfortable: [32, 34], compact: [28, 24] },
  apple: { comfortable: [32, 24], compact: [28, 24] },
  winui: { comfortable: [36, 32], compact: [32, 24] },
  material: { comfortable: [32, 34], compact: [28, 24] },
};

for (const [theme, sizes] of Object.entries(ROWS)) {
  for (const [density, rows] of Object.entries(sizes)) {
    test(`${theme}, ${density} density: list and menu rows are ${rows.join(" and ")} tall`, async () => {
      const app = await fixture(theme, density);
      await app.press("id:menu-trigger");
      await app.waitFor("id:menu-row");
      expect([app.layout("id:list-row")?.height, app.layout("id:menu-row")?.height]).toEqual(rows);
    });
  }
}

test("a phone keeps touch sizing under compact density", async () => {
  const app = await fixture("shellui", "compact", "normal", "ios");
  expect(app.layout("id:button-primary")?.height).toBe(HEIGHTS.shellui.touch);
});
