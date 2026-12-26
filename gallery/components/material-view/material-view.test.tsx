// MaterialView, the internal renderer behind Bar and the material lab, on every backend, with the controls that take a
// material.

import { expect, open, test } from "nsh/test";
import type { PreferencesPatch } from "xshell-ui";

async function fixture(preferences: PreferencesPatch = {}) {
  const app = await open("./material-view.fixture.tsx", {
    storage: { preferences: JSON.stringify({ theme: "shellui", ...preferences }) },
    platform: "macos",
    colorScheme: "light",
  });
  await app.waitFor("text:Native");
  return app;
}

test("1. every backend renders its children", async () => {
  const app = await fixture();
  for (const name of ["Native", "CSS", "Shader", "Solid"]) expect(app.shows(`text:${name}`)).toBe(true);
});

test("2. a material inside a material draws solid, on a surface and on a button", async () => {
  const app = await fixture();
  const solid = app.viewStyle("id:solid")?.backgroundColor;
  expect(solid).toBeDefined();
  expect(app.viewStyle("id:nested")?.backgroundColor).toEqual(solid);
  expect(app.viewStyle("id:css")?.backgroundColor).not.toEqual(solid);
  const plain = app.viewStyle("id:plain-button")?.backgroundColor;
  expect(plain).toBeDefined();
  expect(app.viewStyle("id:nested-button")?.backgroundColor).toEqual(plain);
  expect(app.viewStyle("id:button")?.backgroundColor).not.toEqual(plain);
});

test("3. high contrast draws every backend solid", async () => {
  const app = await fixture({ contrast: "high" });
  const solid = app.viewStyle("id:solid")?.backgroundColor;
  expect(solid).toBeDefined();
  for (const id of ["native", "css", "shader"]) expect(app.viewStyle(`id:${id}`)?.backgroundColor).toEqual(solid);
});

test("4. intensity moves every material, and so does the preferred base", async () => {
  const regular = await fixture();
  const clear = await fixture({ material: { base: "glass-clear" } });
  const thick = await fixture({ material: { intensity: "thick" } });
  const drawn = (app: typeof regular, id: string) => JSON.stringify(app.viewStyle(`id:${id}`));
  for (const app of [clear, thick]) expect(drawn(app, "css-glass")).not.toBe(drawn(regular, "css-glass"));
  expect(drawn(clear, "css-frosted")).not.toBe(drawn(regular, "css-frosted"));
  expect(drawn(thick, "css-frosted")).not.toBe(drawn(regular, "css-frosted"));
});

test("5. turning transparency off draws every material solid and drops the edge blur", async () => {
  const app = await fixture({ material: { enabled: false } });
  const solid = app.viewStyle("id:solid")?.backgroundColor;
  for (const id of ["native", "css-glass", "css-frosted", "shader"])
    expect(app.viewStyle(`id:${id}`)?.backgroundColor).toEqual(solid);
  expect(app.viewStyle("id:button")?.backgroundColor).toEqual(app.viewStyle("id:plain-button")?.backgroundColor);
  expect(app.shows("text:Edge bands 0")).toBe(true);
  expect((await fixture()).shows("text:Edge bands 0")).toBe(false);
});

test("6. a window takes the system's own mica and acrylic, and none under high contrast or without transparency", async () => {
  expect((await fixture()).shows("text:Windows window popover")).toBe(true);
  expect((await fixture({ contrast: "high" })).shows("text:Windows none none")).toBe(true);
  expect((await fixture({ material: { enabled: false } })).shows("text:Windows none none")).toBe(true);
});

test("7. macOS fills over a system material where none has the tone, and tints glass on the clear base", async () => {
  expect((await fixture()).viewStyle("id:native-fill")?.backgroundColor).toBeDefined();
  const clear = await fixture({ material: { base: "glass-clear" } });
  expect(clear.viewStyle("id:native-fill")?.backgroundColor).toBeUndefined();
});
