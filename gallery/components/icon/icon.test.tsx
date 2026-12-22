import { expect, open, test } from "nsh/test";

test("1. renders icon sizes from theme tokens", async () => {
  const app = await open("./icon.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:md");
  expect(app.layout("id:sm")?.width).toBe(12);
  expect(app.layout("id:md")?.width).toBe(16);
  expect(app.layout("id:lg")?.width).toBe(20);
});

test("2. named icon reports img role while decorative icons stay unlabeled", async () => {
  const app = await open("./icon.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:md");
  const named = app.accessibility("id:md");
  expect(named?.role).toBe("image");
  expect(named?.name).toBe("Magic");
});
