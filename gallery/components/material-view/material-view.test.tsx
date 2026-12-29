// MaterialView, the internal renderer behind Panel and the material lab, on every backend, with the controls that take a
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
  expect(app.viewStyle("id:nested-button")?.backgroundColor).not.toEqual(app.viewStyle("id:button")?.backgroundColor);
});

test("3. high contrast draws every backend solid", async () => {
  const app = await fixture({ contrast: "high" });
  const solid = app.viewStyle("id:solid")?.backgroundColor;
  expect(solid).toBeDefined();
  for (const id of ["native", "css", "shader"]) expect(app.viewStyle(`id:${id}`)?.backgroundColor).toEqual(solid);
});

test("4. intensity moves every material", async () => {
  const regular = await fixture();
  const thick = await fixture({ material: { intensity: "thick" } });
  const drawn = (app: typeof regular, id: string) => JSON.stringify(app.viewStyle(`id:${id}`));
  expect(drawn(thick, "css-glass")).not.toBe(drawn(regular, "css-glass"));
  expect(drawn(thick, "css-frost")).not.toBe(drawn(regular, "css-frost"));
});

test("5. a system theme blurs its layers and leaves controls in its own fill", async () => {
  const app = await fixture({ theme: "apple", material: { backend: "css" } });
  const solid = app.viewStyle("id:solid")?.backgroundColor;
  expect(app.viewStyle("id:theme-layer")?.backgroundColor).toBeDefined();
  expect(app.viewStyle("id:theme-layer")?.backgroundColor).not.toEqual(solid);
  expect(app.viewStyle("id:theme-layer")).toEqual(app.viewStyle("id:css-glass"));
  // Glass would differ here: one button is in a scope drawn by CSS, the other is drawn by the system.
  const system = await fixture({ theme: "apple" });
  expect(system.viewStyle("id:button")?.backgroundColor).toBeDefined();
  expect(system.viewStyle("id:button")).toEqual(system.viewStyle("id:theme-button"));
  expect(app.shows("text:Edge bands 0")).toBe(false);
});

test("6. a window takes the system's own mica and acrylic, and none under high contrast", async () => {
  expect((await fixture()).shows("text:Windows window popover")).toBe(true);
  expect((await fixture({ contrast: "high" })).shows("text:Windows none none")).toBe(true);
});

test("7. macOS fills over a system material where none has the tone", async () => {
  expect((await fixture()).viewStyle("id:native-fill")?.backgroundColor).toBeDefined();
});

test("8. a blur radius of its own takes a surface from the system's material to a renderer that has one", async () => {
  const [own, blurred] = (await fixture()).texts("id:paths").join().split(" ");
  expect(own).toBe("native");
  expect(["shader", "css"]).toContain(blurred);
});

test("9. a shader shows the material's plain fill until it has drawn", async () => {
  // A headless host never draws a shader, so its first frame never comes.
  expect((await fixture()).viewStyle("id:shader")?.backgroundColor).toBeDefined();
});

test("10. the color a theme gives a layer reaches every surface on it", async () => {
  const fills = async (theme: string) => (await fixture({ theme })).texts("id:fills").join().split("; ");
  const tinted = /oklch\(0\.69\d* 0\.19\d* 30/;
  for (const fill of await fills("shellui")) expect(fill).not.toMatch(tinted);
  for (const fill of await fills("tinted")) expect(fill).toMatch(tinted);
});
