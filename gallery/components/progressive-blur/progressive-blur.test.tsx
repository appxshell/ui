// ProgressiveBlur's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";

test("1. renders its edge-fading bands and foreground content", async () => {
  const app = await open("./progressive-blur.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:Progressive edge");
  expect(app.layout("id:progressive-blur")?.height).toBeGreaterThan(20);
});

test("2. takes the size its caller gives it when it holds no content", async () => {
  const app = await open("./progressive-blur.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:Progressive edge");
  expect(app.layout("id:bare")?.height).toBe(40);
});
