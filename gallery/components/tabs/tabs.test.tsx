import { expect, open, test } from "nsh/test";

test("1. reported as a tablist and switches selected tab on press", async () => {
  const app = await open("./tabs.fixture.tsx", { storage: { theme: "shellui" }, platform: "macos" });
  await app.waitFor("text:tab overview");
  expect(app.accessibility("id:tabs")?.role).toBe("tablist");
  await app.press("id:tabs-controls");
  await app.waitFor("text:tab controls");
});

test("2. renders under apple pill and material fill switches", async () => {
  const apple = await open("./tabs.fixture.tsx", { storage: { theme: "apple" }, platform: "macos" });
  await apple.waitFor("text:tab overview");
  const mat = await open("./tabs.fixture.tsx", { storage: { theme: "material" }, platform: "macos" });
  await mat.waitFor("text:tab overview");
  expect(mat.shows("text:Controls")).toBe(true);
});
