// A plate keeps the same distance to its track on every side, none under Material, and its corners are concentric with the track's.

import { type App, expect, open, test } from "nsh/test";

/** Material's plate fills the track, up to the line around glass, which the system's own glass does not have. */
const insetOf = (theme: string, line = 0) => (theme === "material" ? line : 3);
const CAPSULE = 999;

function radius(app: App, id: string) {
  return app.viewStyle(`id:${id}`)?.cornerRadii?.[0] ?? 0;
}

function expectSeated(app: App, track: string, inset: number) {
  const outer = app.layout(`id:${track}`);
  const first = app.layout(`id:${track}-first`);
  const last = app.layout(`id:${track}-last`);
  if (!outer || !first || !last) throw new Error(track + " is not laid out");
  expect(first.x - outer.x).toBe(inset);
  expect(outer.x + outer.width - last.x - last.width).toBe(inset);
  for (const plate of [first, last]) {
    expect(plate.y - outer.y).toBe(inset);
    expect(outer.y + outer.height - plate.y - plate.height).toBe(inset);
  }
  const corner = radius(app, track);
  expect(radius(app, track + "-first")).toBe(corner === CAPSULE ? CAPSULE : corner - inset);
}

for (const theme of ["shellui", "apple", "winui", "material"]) {
  for (const sizing of ["pointer", "touch"]) {
    test(`${theme}, ${sizing}: the plate sits evenly in its track`, async () => {
      const app = await open("./control-track.fixture.tsx", { storage: { theme, sizing }, platform: "macos" });
      await app.waitFor("id:segmented-plate");
      for (const track of ["segmented", "group"]) {
        expectSeated(app, track, insetOf(theme));
        expect(app.viewStyle(`id:${track}`)?.backgroundColor).toBeDefined();
      }
    });

    test(`${theme}, ${sizing}: the tracks of glass are one height`, async () => {
      const app = await open("./control-track.fixture.tsx", { storage: { theme, sizing }, platform: "macos" });
      await app.waitFor("id:glass-segmented-plate");
      for (const track of ["glass-segmented", "glass-group"]) {
        expectSeated(app, track, insetOf(theme, app.viewStyle(`id:${track}`)?.borderWidths?.[0] ?? 0));
        expect(app.layout(`id:${track}`)?.height).toBe(app.layout("id:segmented")?.height);
      }
    });
  }
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`material, ${colorScheme}: a chosen segment has the color of a pressed toggle`, async () => {
    const app = await open("./control-track.fixture.tsx", {
      storage: { theme: "material" },
      platform: "macos",
      colorScheme,
    });
    await app.waitFor("id:segmented-plate");
    const chosen = app.viewStyle("id:group-first")?.backgroundColor;
    expect(chosen).toBeDefined();
    expect(app.viewStyle("id:segmented-plate")?.backgroundColor).toEqual(chosen);
  });
}

test("in a track of glass every label is as dark as the chosen one", async () => {
  const app = await open("./control-track.fixture.tsx", { storage: { theme: "apple" }, platform: "macos" });
  await app.waitFor("id:glass-segmented-plate");
  const chosen = app.spanStyle("id:glass-segmented >> text:First").color;
  expect(chosen).toBeDefined();
  expect(app.spanStyle("id:glass-segmented >> text:Last").color).toEqual(chosen);
});
