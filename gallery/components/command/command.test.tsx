import { expect, open, test } from "nsh/test";

test("1. typing narrows the list, by keywords too, and Return runs the item", async () => {
  const app = await open("./command.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:New file");
  await app.type("id:palette", "browse");
  await app.waitUntil(() => !app.shows("text:New file"));
  await app.keyboard.press("enter");
  await app.waitFor("text:last open");
});

test("2. a press runs an item, and a disabled one does nothing", async () => {
  const app = await open("./command.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:Dark theme");
  expect(app.enabled("text:Print")).toBe(false);
  await app.press("text:Dark theme");
  await app.waitFor("text:last dark");
});

test("3. shows groups, keys and that nothing matches", async () => {
  const app = await open("./command.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:File");
  expect(app.shows("text:⌘N")).toBe(true);
  await app.type("id:palette", "zzz");
  await app.waitFor("text:No matches");
});

test("4. Escape with nothing typed asks to close", async () => {
  const app = await open("./command.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:New file");
  await app.keyboard.press("escape");
  await app.waitFor("text:canceled 1");
});
