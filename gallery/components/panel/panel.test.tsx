// Panel's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";
import type { PreferencesPatch } from "xshell-ui";

async function fixture(preferences: PreferencesPatch = {}) {
  const app = await open("./panel.fixture.tsx", {
    storage: {
      // CSS paints a fill the tests can read; native glass leaves the color to the system.
      preferences: JSON.stringify({ theme: "shellui", material: { backend: "css" }, ...preferences }),
    },
    platform: "macos",
    height: 1200,
    colorScheme: "light",
  });
  await app.waitFor("text:Default");
  return app;
}

type App = Awaited<ReturnType<typeof fixture>>;
const drawn = (app: App, id: string) => JSON.stringify(app.viewStyle(`id:${id}`));

test("1. draws the material its caller names, and draws solid under high contrast", async () => {
  const app = await fixture();
  expect(drawn(app, "frost")).not.toBe(drawn(app, "glass"));
  const solid = await fixture({ contrast: "high" });
  const fill = solid.viewStyle("id:default")?.backgroundColor;
  expect(fill).toBeDefined();
  for (const id of ["frost", "frost-low", "glass", "glass-blur", "clear"]) {
    expect(solid.viewStyle(`id:${id}`)?.backgroundColor).toEqual(fill);
  }
});

test("2. cover sets how much of the material's own color lies on what is behind", async () => {
  const app = await fixture();
  const alpha = (id: string) => {
    const hex = /^#[0-9a-f]{6}([0-9a-f]{2})$/i.exec(String(app.viewStyle(`id:${id}`)?.backgroundColor));
    if (!hex?.[1]) throw new Error("no translucent color: " + id);
    return Number.parseInt(hex[1], 16) / 255;
  };
  expect(alpha("frost-low")).toBeCloseTo(0.2, 1);
  expect(alpha("frost-high")).toBeCloseTo(0.9, 1);
});

test("3. a blur radius of its own leaves native glass for a renderer that has one", async () => {
  const app = await fixture({ material: { backend: "auto" } });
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
  expect(app.viewStyle("id:default")?.cornerRadii?.[0]).toBe(10);
  expect(app.viewStyle("id:square")?.cornerRadii?.[0] ?? 0).toBe(0);
});

test("7. content made from a signal follows it", async () => {
  const app = await fixture();
  await app.press("id:more");
  await app.waitFor("text:2 selected");
  expect(app.shows("text:1 selected")).toBe(false);
});
