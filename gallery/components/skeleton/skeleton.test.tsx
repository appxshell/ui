import { expect, open, test } from "nsh/test";

test("1. renders circle, rect and multi-line skeleton placeholders", async () => {
  const app = await open("./skeleton.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:avatar");
  expect(app.layout("id:avatar")?.width).toBe(40);
  expect(app.layout("id:avatar")?.height).toBe(40);
  expect(app.layout("id:card")?.height).toBe(64);
  expect((app.layout("id:lines")?.height ?? 0) > 40).toBe(true);
});
