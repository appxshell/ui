import { expect, open, test } from "nsh/test";

test("1. renders segments with gliding plate and switches selection on press", async () => {
  const app = await open("./segmented-control.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:mode light");
  expect(app.shows("id:mode-plate")).toBe(true);
  await app.press("id:mode-dark");
  await app.waitFor("text:mode dark");
  expect(app.shows("text:mode dark")).toBe(true);
});
