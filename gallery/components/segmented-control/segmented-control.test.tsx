import { expect, open, test } from "nsh/test";

test("1. renders segments with gliding plate and switches selection on press", async () => {
  const app = await open("./segmented-control.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:mode light");
  expect(app.shows("id:mode-plate")).toBe(true);
  // Shell UI draws the track and the plate as capsules
  for (const id of ["mode", "mode-plate", "mode-light"]) expect(app.viewStyle(`id:${id}`)?.cornerRadii?.[0]).toBe(999);
  await app.press("id:mode-dark");
  await app.waitFor("text:mode dark");
  expect(app.shows("text:mode dark")).toBe(true);
});

for (const theme of ["shellui", "apple", "winui", "material"]) {
  test(`2. ${theme} draws a plate inside a track`, async () => {
    const app = await open("./segmented-control.fixture.tsx", {
      storage: { theme },
      platform: "macos",
    });
    await app.waitFor("id:mode-plate");
    const [track, plate] = [app.viewStyle("id:mode"), app.viewStyle("id:mode-plate")];
    expect(track?.backgroundColor).toBeDefined();
    expect(plate?.backgroundColor).toBeDefined();
    expect(plate?.backgroundColor).not.toBe(track?.backgroundColor);
    const [inner, outer] = [app.layout("id:mode-plate")?.height ?? 0, app.layout("id:mode")?.height ?? 0];
    if (theme === "material") expect(inner).toBe(outer);
    else expect(inner).toBeLessThan(outer);
  });
}
