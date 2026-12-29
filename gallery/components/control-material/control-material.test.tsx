// What draws the controls that take a `cover`, where they step back, and that they still work.

import { expect, open, test } from "nsh/test";

type Mode = "glass" | "full" | "own" | "contrast" | "own-contrast" | "solid-popup";
type Scheme = "light" | "dark";

// Select gives its testID to the view around its trigger, which paints nothing, so test 6 alone covers it.
const CONTROLS = [
  "segmented",
  "group",
  "toggle",
  "field-container",
  "time-container",
  "date",
  "shortcut-container",
  "badge",
] as const;

const TRACKS: ReadonlySet<string> = new Set(["segmented", "group"]);
const FIELDS: ReadonlySet<string> = new Set(["field-container", "time-container", "date", "shortcut-container"]);

async function fixture(mode: Mode = "glass", colorScheme: Scheme = "light") {
  const app = await open("./control-material.fixture.tsx", {
    storage: { mode },
    platform: "macos",
    width: 900,
    height: 4000,
    colorScheme,
  });
  await app.waitFor("id:nested-state");
  return app;
}

/** Opacity of a resolved fill; 0 where nothing is painted. */
function alpha(color: unknown): number {
  if (typeof color !== "string") return 0;
  const hex = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.exec(color);
  if (hex) return hex[1] === undefined ? 1 : Number.parseInt(hex[1], 16) / 255;
  const slash = /\/\s*([0-9.]+)\s*\)$/.exec(color);
  return slash?.[1] === undefined ? 1 : Number.parseFloat(slash[1]);
}

const fill = (app: Awaited<ReturnType<typeof fixture>>, id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;

test("1. a control is glass without being asked and lets the page through", async () => {
  const app = await fixture();
  for (const id of CONTROLS) {
    expect(fill(app, "page-" + id)).toBeDefined();
    expect(alpha(fill(app, "page-" + id))).toBeLessThan(0.9);
  }
});

test("2. high contrast draws the theme's own fill", async () => {
  const [glass, own] = await Promise.all([fixture("contrast"), fixture("own-contrast")]);
  for (const id of CONTROLS) expect(glass.viewStyle(`id:page-${id}`)).toEqual(own.viewStyle(`id:page-${id}`));
});

test("3. the theme's own fill is frosted on a page, and the veil the theme wrote inside a translucent bar", async () => {
  const [light, dark] = await Promise.all([fixture("own"), fixture("own", "dark")]);
  for (const app of [light, dark]) {
    for (const id of CONTROLS) {
      // The theme writes opaque fields, and an opaque track in dark: an opaque fill stays as written.
      const opaque = FIELDS.has(id) || (app === dark && TRACKS.has(id));
      expect(alpha(fill(app, "page-" + id))).toBeCloseTo(opaque ? 1 : 0.7, 1);
      const nested = alpha(fill(app, "nested-" + id));
      if (opaque) expect(nested).toBe(1);
      else expect(nested).toBeLessThan(0.3);
    }
  }
});

test("4. a control of glass steps back to the theme's own fill inside a translucent bar", async () => {
  const [glass, own] = await Promise.all([fixture(), fixture("own")]);
  for (const id of CONTROLS) expect(fill(glass, "nested-" + id)).toBe(fill(own, "nested-" + id));
});

test("5. a pressed toggle looks different from one that is not, in every mode", async () => {
  const apps = await Promise.all(
    (["glass", "contrast", "own"] as const).flatMap((mode) => [fixture(mode, "light"), fixture(mode, "dark")]),
  );
  for (const app of apps) expect(fill(app, "page-pressed")).not.toBe(fill(app, "page-toggle"));
});

test("6. a solid badge is never glass", async () => {
  const [glass, own] = await Promise.all([fixture(), fixture("own")]);
  expect(fill(glass, "page-solid-badge")).toBe(fill(own, "page-solid-badge"));
});

test("7. every control still takes its input", async () => {
  const app = await fixture();
  await app.press("id:page-segmented-b");
  await app.press("id:page-group >> text:Beta");
  await app.press("id:page-toggle");
  await app.type("id:page-field", "Ada");
  await app.press("id:page-select");
  await app.waitFor("text:page b b true Ada none");
});

test("8. cover sets the opacity of a control's fill, on glass and in the theme's own fill", async () => {
  const modes = [
    ["glass", 0.72],
    ["own", 1],
  ] as const;
  const cases = await Promise.all(
    modes.flatMap(([mode, edge]) =>
      (["light", "dark"] as const).map(async (scheme) => ({ app: await fixture(mode, scheme), edge })),
    ),
  );
  for (const { app, edge } of cases) {
    for (const id of CONTROLS) {
      // On glass a fill is thinner at the edge, which is the part the background color paints; a track is even.
      expect(alpha(fill(app, "covered-" + id))).toBeCloseTo(TRACKS.has(id) ? 0.4 : 0.4 * edge, 1);
    }
    // What is selected or pressed must stay readable, so it ignores the cover.
    expect(alpha(fill(app, "covered-pressed"))).toBeGreaterThan(0.6);
  }
});

test("9. high contrast ignores the cover", async () => {
  const app = await fixture("contrast");
  for (const id of CONTROLS) expect(app.viewStyle(`id:covered-${id}`)).toEqual(app.viewStyle(`id:page-${id}`));
});

test("10. the intensity of the app or of a scope makes the glass of a control nearly solid at 100%", async () => {
  const pairs = await Promise.all(
    (["light", "dark"] as const).map((scheme) => Promise.all([fixture("glass", scheme), fixture("full", scheme)])),
  );
  for (const [half, full] of pairs) {
    for (const id of CONTROLS) {
      expect(alpha(fill(full, "page-" + id))).toBeGreaterThan(Math.max(0.8, alpha(fill(half, "page-" + id))));
      expect(half.viewStyle(`id:scoped-${id}`)).toEqual(full.viewStyle(`id:page-${id}`));
    }
  }
});

test("11. a popup opened from a scope follows the scope", async () => {
  // Popups are solid here, so a control inside one draws its own glass.
  const app = await fixture("solid-popup");
  await app.press("id:open-in");
  await app.waitFor("id:popup-badge-in");
  expect(app.viewStyle("id:popup-badge-in")).toEqual(app.viewStyle("id:scoped-badge"));
  expect(app.viewStyle("id:popup-badge-in")).not.toEqual(app.viewStyle("id:page-badge"));
});

test("12. the intensity of a scope reaches a menu and a panel in it", async () => {
  const [scoped, outside] = await Promise.all(
    ["in", "out"].map(async (id) => {
      const app = await fixture();
      await app.press("id:menu-" + id);
      await app.waitFor("text:Rename");
      return { menu: alpha(app.viewStyle("role:menu")?.backgroundColor), panel: fill(app, "panel-" + id) };
    }),
  );
  expect(scoped!.menu).toBeGreaterThan(outside!.menu);
  expect(scoped!.panel).not.toBe(outside!.panel);
});

test("13. a popup has one edge line, that of its glass and not that of the fields", async () => {
  const app = await fixture();
  await app.press("id:menu-out");
  await app.waitFor("text:Rename");
  const menu = app.viewStyle("role:menu");
  const field = app.viewStyle("id:page-field-container");
  expect(field?.borderColors).toBeDefined();
  expect(menu?.borderColors).not.toEqual(field?.borderColors);
  expect(menu?.borderWidths?.every((width) => width > 0)).toBe(true);
  expect(JSON.stringify(menu?.boxShadow)).not.toContain('"inset":true');
});
