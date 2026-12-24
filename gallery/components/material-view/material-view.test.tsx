// MaterialView, the internal renderer behind Bar and the material lab, on every backend.

import { expect, open, test } from "nsh/test";

async function fixture(theme = "shellui", colorScheme: "light" | "dark" = "light", contrastHigh = false) {
  const app = await open("./material-view.fixture.tsx", {
    storage: { theme, contrastHigh: String(contrastHigh) },
    platform: "macos",
    colorScheme,
  });
  await app.waitFor("text:Native");
  return app;
}

test("1. every backend renders its children", async () => {
  const app = await fixture();
  for (const name of ["Native", "CSS", "Shader", "Solid"]) expect(app.shows(`text:${name}`)).toBe(true);
});

test("2. a material inside a material draws solid", async () => {
  const app = await fixture();
  const solid = app.viewStyle("id:solid")?.backgroundColor;
  expect(solid).toBeDefined();
  expect(app.viewStyle("id:nested")?.backgroundColor).toEqual(solid);
  expect(app.viewStyle("id:css")?.backgroundColor).not.toEqual(solid);
});

test("3. high contrast draws every backend solid", async () => {
  const app = await fixture("shellui", "light", true);
  const solid = app.viewStyle("id:solid")?.backgroundColor;
  expect(solid).toBeDefined();
  for (const id of ["native", "css", "shader"]) expect(app.viewStyle(`id:${id}`)?.backgroundColor).toEqual(solid);
});
