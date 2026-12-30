import { expect, open, test } from "nsh/test";

test("1. a drag of the handle resizes the panels within their limits", async () => {
  const app = await open("./resizable.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:sizes none");
  const side = () => Math.round(app.layout("id:side")?.width ?? 0);
  expect(side()).toBe(200);
  await app.drag("role:adjustable[Resize panels]", { x: 50, y: 0 });
  expect(side()).toBe(250);
  await app.waitFor("text:sizes 250,349");
  await app.drag("role:adjustable[Resize panels]", { x: 200, y: 0 });
  expect(side()).toBe(300);
  await app.drag("role:adjustable[Resize panels]", { x: -280, y: 0 });
  expect(side()).toBe(120);
});

test("2. the others take the place of a hidden panel", async () => {
  const app = await open("./resizable.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:Side");
  await app.press("id:hide");
  await app.waitUntil(() => (app.layout("id:main")?.width ?? 0) > 590);
});
