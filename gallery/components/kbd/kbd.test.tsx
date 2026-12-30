// Kbd's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";

const fixture = async (platform: "macos" | "windows") => {
  const app = await open("./kbd.fixture.tsx", { platform });
  await app.waitFor("id:chord");
  return app;
};

test("1. a chord is one cap for each key, as the platform writes them", async () => {
  const mac = await fixture("macos");
  for (const key of ["⇧", "⌘", "P", "Space"]) expect(mac.shows("text:" + key)).toBe(true);
  const windows = await fixture("windows");
  for (const key of ["Ctrl", "Shift", "P", "Space"]) expect(windows.shows("text:" + key)).toBe(true);
});

test("2. assistive tech reads the whole shortcut as one", async () => {
  const app = await fixture("macos");
  expect(app.accessibility("id:chord")?.label).toBe("⇧⌘P");
});

test("3. a cap of one sign is at least square, and one of a word is wider", async () => {
  const app = await fixture("macos");
  const sign = app.layout("id:single");
  const chord = app.layout("id:word");
  expect(sign && sign.width >= sign.height).toBe(true);
  expect(sign && chord && chord.width > sign.width * 2).toBe(true);
});
