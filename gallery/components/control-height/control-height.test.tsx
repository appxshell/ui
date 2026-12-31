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
  "group-outline",
  "segmented",
  "input-container",
  "select",
  "date",
  "time-container",
  "shortcut-container",
] as const;

async function fixture(
  theme: string,
  density: string,
  contrast = "normal",
  platform: "macos" | "windows" | "ios" | "android" = "macos",
) {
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
  shellui: { comfortable: [32, 32], compact: [28, 24] },
  apple: { comfortable: [32, 24], compact: [28, 24] },
  winui: { comfortable: [36, 32], compact: [32, 24] },
  material: { comfortable: [32, 32], compact: [28, 24] },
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

/** The least hit target of each system. Material asks for 48 on all of them. */
const HIT_MIN = { ios: 44, android: 48 } as const;

for (const theme of Object.keys(HEIGHTS)) {
  for (const platform of ["ios", "android"] as const) {
    test(`${theme} on ${platform}: a menu row is a whole hit target high`, async () => {
      const app = await fixture(theme, "touch", "normal", platform);
      await app.press("id:menu-trigger");
      await app.waitFor("id:menu-row");
      expect(app.layout("id:menu-row")?.height).toBe(theme === "material" ? 48 : HIT_MIN[platform]);
    });
  }
}

/** Themes whose buttons are capsules, in the sizings where they are. */
const CAPSULES: Record<string, readonly (keyof (typeof HEIGHTS)["shellui"])[]> = {
  shellui: ["comfortable", "compact", "touch"],
  apple: ["touch"],
  material: ["comfortable", "compact", "touch"],
};

for (const [theme, densities] of Object.entries(CAPSULES)) {
  for (const density of densities) {
    test(`${theme}, ${density} density: a menu has the corners of the capsule that opens it`, async () => {
      const app = await fixture(theme, density);
      const half = (app.layout("id:menu-trigger")?.height ?? 0) / 2;
      await app.press("id:menu-trigger");
      await app.waitFor("id:menu-row");
      expect(app.viewStyle("role:menu")?.cornerRadii?.[0]).toBe(half);
      expect(app.viewStyle("id:menu-row")?.cornerRadii?.[0]).toBe(half - 4);
    });
  }
}

type Node = ReturnType<Awaited<ReturnType<typeof fixture>>["layoutTree"]>[number];

/** Every view under `node`, itself included, outermost first. */
const flat = (node: Node): Node[] => [node, ...node.children.flatMap(flat)];

/** The views of the popup that is open: the last thing the window holds. */
function popup(app: Awaited<ReturnType<typeof fixture>>): Node[] {
  const root = app.layoutTree().at(-1);
  const panel = root?.children.at(-1);
  if (!panel) throw new Error("no popup is open");
  return flat(panel);
}

/**
 * How far options start to the right of the value: the bar WinUI draws beside the chosen one takes that room, and Apple
 * insets a row under a pointer as a menu of the Mac does.
 */
const OPTION_INDENT: Record<string, Record<string, number>> = {
  winui: { comfortable: 5, compact: 5, touch: 5 },
  apple: { comfortable: 6, compact: 8 },
};

for (const theme of Object.keys(HEIGHTS)) {
  for (const density of ["comfortable", "compact", "touch"]) {
    test(`${theme}, ${density} density: what a field opens lines up with it`, async () => {
      const app = await fixture(theme, density);
      const value = app
        .layoutTree()
        .flatMap(flat)
        .find((n) => n.testID === "select");
      const valueX = value && flat(value).find((n) => n.type === "text")?.frame.x;

      await app.press("id:select");
      await app.waitFor("role:option[Beta]");
      const select = popup(app);
      const search = select.find((n) => n.type === "input")?.frame;
      const option = app.layout("role:option[Beta]");
      expect((select.find((n) => n.type === "text")?.frame.x ?? 0) - (valueX ?? 0)).toBe(
        OPTION_INDENT[theme]?.[density] ?? 0,
      );
      expect([search?.x, search?.width, search?.height]).toEqual([option?.x, option?.width, option?.height]);
      const inset = (option?.x ?? 0) - (select[0]?.frame.x ?? 0);
      await app.keyboard.press("escape");
      await app.waitFor("role:option[Beta]", { state: "gone" });

      await app.press("id:date");
      await app.waitFor("role:button[2026-01-20]");
      const calendar = popup(app)[0]?.frame.x ?? 0;
      // The first day of a row lies against the padding of the panel, with the corners of a button.
      expect((app.layout("role:button[2026-01-04]")?.x ?? 0) - calendar).toBe(inset);
      expect(app.viewStyle("role:button[2026-01-20]")?.cornerRadii).toEqual(
        app.viewStyle("id:icon-button")?.cornerRadii,
      );
    });
  }
}

test("a menu lets a little of the page through beside what opens it, hardly any on Windows, and none as a sheet on a phone", async () => {
  const fills = [];
  for (const platform of ["macos", "windows", "ios"] as const) {
    // oxlint-disable-next-line no-await-in-loop -- one platform at a time
    const app = await fixture("shellui", "comfortable", "normal", platform);
    // oxlint-disable-next-line no-await-in-loop -- one platform at a time
    await app.press("id:menu-trigger");
    // oxlint-disable-next-line no-await-in-loop -- one platform at a time
    await app.waitFor("id:menu-row");
    fills.push(app.viewStyle("role:menu")?.backgroundColor ?? "");
  }
  expect(fills.map((fill) => fill.slice(7))).toEqual(["db", "f5", "ff"]);
});

test("a phone keeps touch sizing under compact density", async () => {
  const app = await fixture("shellui", "compact", "normal", "ios");
  expect(app.layout("id:button-primary")?.height).toBe(HEIGHTS.shellui.touch);
});
