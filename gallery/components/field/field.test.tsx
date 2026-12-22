import { expect, open, test } from "nsh/test";

test("1. renders label, description and replaces description with error", async () => {
  const app = await open("./field.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:Relay host");
  expect(app.shows("text:Optional self-hosted iroh relay")).toBe(true);
  expect(app.shows("text:Key is required")).toBe(true);
  expect(app.shows("text:Hidden when invalid")).toBe(false);
});
