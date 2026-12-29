// `glass` means the same on every component that takes it: translucent in the component's own color, clearer with "clear",
// and gone under high contrast. The runner has no system glass, so these read the CSS one.

import { type App, expect, open, test } from "nsh/test";

type Storage = { theme?: string; glass?: "true" | "clear"; contrast?: "high"; overlay?: string };

async function fixture(storage: Storage) {
  const app = await open("./glass.fixture.tsx", {
    storage,
    platform: "macos",
    width: 900,
    height: 1600,
    colorScheme: "light",
  });
  await app.waitFor("id:ready");
  return app;
}

/** A name in `SURFACES` as a selector: a test id, or a role where the component gives the view no test id. */
const at = (id: string) => (id.includes(":") ? id : `id:${id}`);
const fill = (app: App, id: string) => app.viewStyle(at(id))?.backgroundColor ?? "";
/** The opacity of a `#rrggbbaa` color, and none for no color. */
const alpha = (color: string) => (color ? Number.parseInt(color.slice(7, 9) || "ff", 16) / 255 : 0);

/** The view of each component that becomes glass and has a test id of its own. */
const SURFACES = [
  "button",
  "icon-button",
  "toggle",
  "toggle-on",
  "toggle-group",
  "segmented",
  "text-field-container",
  "text-field-invalid-container",
  "shortcut-container",
  "role:combobox[Region]",
  "date",
  "badge",
  "badge-success",
  "checkbox-card",
  "radio-card",
  "card",
  "toast",
];

/** Those that show their own color. */
const TINTED = new Set(["badge-success"]);

for (const theme of ["shellui", "apple", "winui", "material"]) {
  test(`${theme}: glass is translucent on every component, and clear glass more so`, async () => {
    const [glass, clear] = [await fixture({ theme, glass: "true" }), await fixture({ theme, glass: "clear" })];
    for (const id of SURFACES) {
      const [regular, clearer] = [alpha(fill(glass, id)), alpha(fill(clear, id))];
      expect([id, regular > 0 && regular < 0.95]).toEqual([id, true]);
      // A color stays as strong, for the label on it.
      expect([id, clearer > 0 && (TINTED.has(id) ? clearer === regular : clearer < regular)]).toEqual([id, true]);
    }
  });

  test(`${theme}: under high contrast glass changes nothing`, async () => {
    const [plain, glass] = [
      await fixture({ theme, contrast: "high" }),
      await fixture({ theme, contrast: "high", glass: "true" }),
    ];
    for (const id of SURFACES) expect([id, glass.viewStyle(at(id))]).toEqual([id, plain.viewStyle(at(id))]);
  });
}

test("a badge with a tone keeps its color in glass", async () => {
  const app = await fixture({ glass: "true" });
  const color = (id: string) => fill(app, id).slice(0, 7);
  expect(color("badge-success")).not.toBe(color("badge"));
});

for (const theme of ["shellui", "apple", "winui", "material"]) {
  test(`${theme}: in a track of glass a chosen segment and a pressed toggle are the same veil`, async () => {
    const app = await fixture({ theme, glass: "true" });
    const plate = fill(app, "segmented-plate");
    expect(alpha(plate) > 0 && alpha(plate) < 0.5).toBe(true);
    expect(fill(app, "toggle-group-one")).toBe(plate);
    // Alone it is glass itself, so the veil adds to that.
    expect(alpha(fill(app, "toggle-on"))).toBeGreaterThan(alpha(fill(app, "toggle")));
  });
}

test("a field with an error keeps its edge in glass", async () => {
  const [plain, glass] = [await fixture({}), await fixture({ glass: "true" })];
  const edge = (app: App, id: string) => app.viewStyle(`id:${id}`)?.borderColors?.[0];
  expect(edge(glass, "text-field-invalid-container")).toBe(edge(plain, "text-field-invalid-container"));
  expect(edge(glass, "text-field-invalid-container")).not.toBe(edge(glass, "text-field-container"));
});

for (const [overlay, panel] of [
  ["menu", "role:menu"],
  ["dialog", "id:overlay-panel"],
]) {
  test(`a ${overlay} is glass only when asked`, async () => {
    const [plain, glass] = [await fixture({ overlay }), await fixture({ overlay, glass: "true" })];
    expect(alpha(plain.viewStyle(panel!)?.backgroundColor ?? "")).toBeGreaterThanOrEqual(0.95);
    expect(alpha(glass.viewStyle(panel!)?.backgroundColor ?? "")).toBeLessThan(0.95);
  });
}
