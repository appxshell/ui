import { expect, open, test } from "nsh/test";

test("1. renders segmented time field and disabled state", async () => {
  const app = await open("./date-time-field.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:time 14:30");
  expect(app.shows("id:main-container")).toBe(true);
  expect(app.enabled("id:disabled")).toBe(false);
});
