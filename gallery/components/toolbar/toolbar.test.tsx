import { expect, open, test } from "nsh/test";

test("1. is one Tab stop, whose arrow keys move among the items", async () => {
  const app = await open("./toolbar.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:last none");
  await app.keyboard.press("tab");
  await app.keyboard.press("tab");
  await app.keyboard.press("space");
  await app.waitFor("text:bold true");
  await app.keyboard.press("right");
  await app.keyboard.press("enter");
  await app.waitFor("text:last find");
  await app.keyboard.press("right");
  await app.keyboard.press("enter");
  await app.waitFor("text:last save");
  await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await app.waitFor("text:last after");
});

test("2. disables all of its items at once", async () => {
  const app = await open("./toolbar.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:last none");
  expect(app.enabled("id:off-item")).toBe(false);
});

test("3. a separator runs across the direction of the toolbar", async () => {
  const app = await open("./toolbar.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:last none");
  const line = app.layout("id:line");
  const column = app.layout("id:column-line");
  expect(line?.height).toBeGreaterThan(line?.width ?? 0);
  expect(column?.width).toBeGreaterThan(column?.height ?? 0);
});

test("4. buttons and toggles are bare by default, and what a popover in it shows is not", async () => {
  const app = await open("./toolbar.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:inside");
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  const raised = fill("before");
  expect(raised).toBeDefined();
  for (const id of ["bold", "search", "save", "more"]) expect(fill(id)).not.toBe(raised);
  expect(fill("inside")).toBe(raised);
});

test("5. a toggle group in it draws no track and follows its direction", async () => {
  const app = await open("./toolbar.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:group-a");
  const [group, a, b] = ["group", "group-a", "group-b"].map((id) => app.layout(`id:${id}`));
  expect(a?.y).toBe(group?.y);
  expect(b?.y).toBeGreaterThan(a?.y ?? 0);
  expect(b?.x).toBe(a?.x);
});
