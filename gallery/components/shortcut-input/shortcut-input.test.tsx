import { expect, open, test } from "nsh/test";

test("1. renders initial shortcut, empty placeholder, and disabled state", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:binding ctrl+shift+k");
  expect(app.shows("text:Record key…")).toBe(true);
  expect(app.enabled("id:main")).toBe(true);
  expect(app.enabled("id:disabled")).toBe(false);
});

test("2. invalid ShortcutInput inherits Field error styling", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:binding ctrl+shift+k");
  const normal = app.viewStyle("id:main")?.borderColors?.[0];
  const invalid = app.viewStyle("id:invalid")?.borderColors?.[0];
  expect(invalid).toBeDefined();
  expect(invalid).not.toBe(normal);
});

test("3. default placeholder follows locale while explicit placeholder wins", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:binding ctrl+shift+k");
  expect(app.shows("text:Press shortcut…")).toBe(true);
  expect(app.shows("text:Record key…")).toBe(true);
  await app.press("id:locale-zh");
  await app.waitFor("text:按下快捷键…");
  expect(app.shows("text:Record key…")).toBe(true);
  expect(app.shows("text:Press shortcut…")).toBe(false);
});
