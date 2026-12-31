import { expect, open, test } from "nsh/test";

test("1. a press on a folder shows or hides what is under it", async () => {
  const app = await open("./tree.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:main.ts");
  expect(app.shows("text:deep.ts")).toBe(false);
  await app.press("text:lib");
  await app.waitFor("text:deep.ts");
  await app.press("text:src");
  await app.waitUntil(() => !app.shows("text:main.ts"));
});

test("2. the arrow keys move, open and close, and Return opens an item", async () => {
  const app = await open("./tree.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:main.ts");
  await app.press("text:main.ts");
  await app.waitFor("text:picked main");
  await app.keyboard.press("down");
  await app.waitFor("text:picked lib");
  await app.keyboard.press("right");
  await app.waitFor("text:deep.ts");
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitFor("text:opened deep");
});

test("3. an item is indented under its folder", async () => {
  const app = await open("./tree.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:main.ts");
  expect(app.layout("text:main.ts")?.x).toBeGreaterThan((app.layout("text:README.md")?.x ?? 0) + 8);
});

test("4. says when it has no rows", async () => {
  const app = await open("./tree.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:No files");
});

test("5. a chosen row keeps its color under the pointer", async () => {
  const app = await open("./tree-selected.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:main.ts");
  const fill = (name: string) => app.viewStyle(`role:treeitem[${name}]`)?.backgroundColor;
  const chosen = fill("main.ts");
  expect(chosen).toBeDefined();
  await app.press("text:main.ts");
  expect(fill("main.ts")).toBe(chosen);
  await app.hover("text:README.md");
  await app.waitUntil(() => fill("README.md") !== undefined);
  expect(fill("README.md")).not.toBe(chosen);
  expect(fill("main.ts")).toBe(chosen);
});
