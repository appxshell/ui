import { expect, open, test } from "nsh/test";

test("1. reported with progressbar role and value", async () => {
  const app = await open("./progress.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:det");
  const node = app.accessibility("id:det");
  expect(node?.role).toBe("progressbar");
  expect(node?.name).toBe("Sync progress");
  expect(app.layout("id:det")?.width ?? 0).toBeGreaterThan(20);
  expect(app.accessibility("id:indet")?.role).toBe("progressbar");
});
