// Spinner's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";

type Platform = "ios" | "macos";

async function fixture(platform: Platform = "macos") {
  const app = await open("./spinner.fixture.tsx", { platform });
  await app.waitFor("id:md");
  return app;
}

test("1. reported as a status region with its label", async () => {
  const app = await fixture();
  const sm = app.accessibility("id:sm");
  expect(sm?.role).toBe("status");
  expect(sm?.name).toBe("Syncing");
  expect(app.accessibility("id:md")?.name).toBe("Loading");
});

test("2. sizes match icon tokens on pointer and touch", async () => {
  const desktop = await fixture("macos");
  expect(desktop.layout("id:sm")?.width).toBe(12);
  expect(desktop.layout("id:md")?.width).toBe(16);
  expect(desktop.layout("id:lg")?.width).toBe(20);
  const phone = await fixture("ios");
  expect(phone.layout("id:md")?.width).toBe(20);
});
