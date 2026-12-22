import { expect, open, test } from "nsh/test";

test("1. reported as a slider with formatted readout and disabled state", async () => {
  const app = await open("./slider.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:64%");
  expect(app.shows("id:main")).toBe(true);
  expect(app.shows("text:64%")).toBe(true);
  expect(app.enabled("id:disabled")).toBe(false);
});
