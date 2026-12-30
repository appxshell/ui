// Reorder list recipe: acceptance tests.

import { expect, open, test } from "nsh/test";

const fixture = async () => {
  const app = await open("./ReorderList.fixture.tsx", { platform: "macos", width: 480, height: 500 });
  await app.waitFor("id:task-plan");
  return app;
};

test("1. a row dropped on the lower half of another goes after it, and on the upper half before it", async () => {
  const app = await fixture();
  const height = app.layout("id:task-plan")?.height ?? 0;
  const step = (app.layout("id:task-draft")?.y ?? 0) - (app.layout("id:task-plan")?.y ?? 0);
  await app.drag("id:task-plan", { x: 0, y: step * 2 + height * 0.3 });
  await app.waitFor("text:draft review plan publish");
  await app.drag("id:task-publish", { x: 0, y: -step * 3 - height * 0.3 });
  await app.waitFor("text:publish draft review plan");
});

test("2. where nothing would change, a drop changes nothing", async () => {
  const app = await fixture();
  const height = app.layout("id:task-plan")?.height ?? 0;
  await app.drag("id:task-plan", { x: 0, y: height * 0.75 });
  await app.wait(50);
  expect(app.shows("text:plan draft review publish")).toBe(true);
});

test("3. the menu moves a row too, and the focus stays with the row", async () => {
  const app = await fixture();
  await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await app.waitFor("text:Move down");
  // "Move up" is off for the first row
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitFor("text:draft plan review publish");
  await app.waitUntil(() => !app.shows("text:Move down"));
  await app.keyboard.press("enter");
  await app.waitFor("text:Move down");
  await app.press("text:Move down");
  await app.waitFor("text:draft review plan publish");
});
