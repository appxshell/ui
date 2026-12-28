// A plate keeps the same distance to its track on every side, and its corners are concentric with the track's.
// Tabs draws a track under Apple only; the other themes mark the chosen tab with a line or a fill.

import { type App, expect, open, test } from "nsh/test";

const INSET = 3;
const CAPSULE = 999;

function radius(app: App, id: string) {
  return app.viewStyle(`id:${id}`)?.cornerRadii?.[0] ?? 0;
}

function expectSeated(app: App, track: string) {
  const outer = app.layout(`id:${track}`);
  const first = app.layout(`id:${track}-first`);
  const last = app.layout(`id:${track}-last`);
  if (!outer || !first || !last) throw new Error(track + " is not laid out");
  expect(first.x - outer.x).toBe(INSET);
  expect(outer.x + outer.width - last.x - last.width).toBe(INSET);
  for (const plate of [first, last]) {
    expect(plate.y - outer.y).toBe(INSET);
    expect(outer.y + outer.height - plate.y - plate.height).toBe(INSET);
  }
  const corner = radius(app, track);
  expect(radius(app, track + "-first")).toBe(corner === CAPSULE ? CAPSULE : corner - INSET);
}

for (const theme of ["shellui", "apple", "winui", "material"]) {
  for (const sizing of ["pointer", "touch"]) {
    test(`${theme}, ${sizing}: the plate sits evenly in its track`, async () => {
      const app = await open("./control-track.fixture.tsx", { storage: { theme, sizing }, platform: "macos" });
      await app.waitFor("id:segmented-plate");
      for (const track of theme === "apple" ? ["segmented", "group", "tabs"] : ["segmented", "group"]) {
        expectSeated(app, track);
        expect(app.viewStyle(`id:${track}`)?.backgroundColor).toBeDefined();
      }
    });
  }
}

test("in a translucent bar every label of a track is as dark as the chosen one", async () => {
  const app = await open("./control-track.fixture.tsx", { storage: { theme: "apple" }, platform: "macos" });
  await app.waitFor("id:bar-segmented-plate");
  for (const track of ["bar-segmented", "bar-tabs"]) {
    const chosen = app.spanStyle(`id:${track} >> text:First`).color;
    expect(chosen).toBeDefined();
    expect(app.spanStyle(`id:${track} >> text:Last`).color).toEqual(chosen);
  }
});
