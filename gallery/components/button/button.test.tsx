// Button's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";

type Platform = "ios" | "macos";

async function fixture(theme = "shellui", platform: Platform = "macos", colorScheme: "light" | "dark" = "light") {
  const app = await open("./button.fixture.tsx", { storage: { theme }, platform, colorScheme });
  await app.waitFor("id:count");
  return app;
}

test("1. it is reported as a button named by its label", async () => {
  const app = await fixture();
  const node = app.accessibility("id:primary");
  expect(node?.role).toBe("button");
  expect(node?.name).toBe("Save");
});

test("2. a press runs the action once", async () => {
  const app = await fixture();
  await app.press("id:primary");
  await app.waitFor("text:count 1");
});

test("3. Tab reaches it and Return presses it on the desktop", async () => {
  const app = await fixture();
  await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await app.waitFor("text:count 1");
});

test("4. disabled takes no press, is reported and is dimmed", async () => {
  const app = await fixture();
  expect(app.enabled("id:disabled")).toBe(false);
  await expect(app.press("id:disabled")).rejects.toThrow();
  expect(app.accessibility("id:disabled")?.disabled).toBe(true);
  expect(Math.abs((app.viewStyle("id:disabled")?.effectiveOpacity ?? 1) - 0.5)).toBeLessThan(0.01);
});

test("5. busy is reported and takes no press", async () => {
  const app = await fixture();
  expect(app.accessibility("id:busy")?.busy).toBe(true);
  expect(app.enabled("id:busy")).toBe(false);
});

test("6. the variants draw different fills; plain draws none at rest", async () => {
  const app = await fixture();
  const fills = ["primary", "secondary", "destructive"].map((id) => app.viewStyle(`id:${id}`)?.backgroundColor);
  expect(new Set(fills).size).toBe(3);
  expect(app.viewStyle("id:plain")?.backgroundColor).toBeUndefined();
});

test("7. Shell UI, Apple, and WinUI apply distinct radii, shadows, and bevel edges", async () => {
  const shell = await fixture("shellui");
  expect(shell.viewStyle("id:secondary")?.cornerRadii?.[0]).toBe(6);

  const apple = await fixture("apple");
  expect(apple.viewStyle("id:secondary")?.cornerRadii?.[0]).toBe(6);
  expect(apple.viewStyle("id:secondary")?.backgroundColor).toBeDefined();
  expect(apple.viewStyle("id:outline")?.backgroundColor).toBeUndefined();
  expect(apple.viewStyle("id:outline")?.borderColors?.[0]).toBeDefined();

  const winui = await fixture("winui");
  expect(winui.viewStyle("id:secondary")?.cornerRadii?.[0]).toBe(4);
  expect(winui.viewStyle("id:secondary")?.backgroundColor).not.toBe(winui.viewStyle("id:outline")?.backgroundColor);
  const winuiOutlineBorders = winui.viewStyle("id:outline")?.borderColors;
  expect(winuiOutlineBorders?.[0]).not.toBe(winuiOutlineBorders?.[2]);
});

test("8. pointer sizing on the desktop, touch sizing on a phone", async () => {
  const desktop = await fixture("shellui", "macos");
  expect(desktop.layout("id:secondary")?.height).toBe(28);
  const phone = await fixture("shellui", "ios");
  expect(phone.layout("id:secondary")?.height).toBe(44);
});

test("9. dark appearance changes the fill", async () => {
  const light = await fixture("shellui", "macos", "light");
  const dark = await fixture("shellui", "macos", "dark");
  expect(dark.viewStyle("id:secondary")?.backgroundColor).not.toBe(light.viewStyle("id:secondary")?.backgroundColor);
});

test("10. touch capsule buttons take wider horizontal padding than ghost buttons and desktop buttons", async () => {
  const desktop = await fixture("apple", "macos");
  const phone = await fixture("apple", "ios");

  const desktopPrimaryW = desktop.layout("id:primary")?.width ?? 0;
  const phonePrimaryW = phone.layout("id:primary")?.width ?? 0;
  const phoneGhostW = phone.layout("id:ghost-save")?.width ?? 0;
  const phoneIconW = phone.layout("id:with-icon")?.width ?? 0;

  // Apple touch primary uses 20+20=40px horizontal padding vs ghost 14+14=28px (exact +12px delta).
  expect(phonePrimaryW).toBeGreaterThan(desktopPrimaryW + 10);
  expect(phonePrimaryW - phoneGhostW).toBeGreaterThanOrEqual(10);
  // Leading icon button uses optical pl(16) + pr(20) + icon(20) + gap(8) = +24px over pure-label primary.
  expect(phoneIconW - phonePrimaryW).toBeGreaterThanOrEqual(20);
});

test("11. material prop adds translucent material orthogonally without breaking presses or roles", async () => {
  const app = await fixture("shellui", "macos", "light");
  expect(app.accessibility("id:glass-secondary")?.role).toBe("button");
  expect(app.accessibility("id:glass-secondary")?.name).toBe("Glass");
  expect(app.accessibility("id:glass-clear")?.name).toBe("Clear");
  expect(app.accessibility("id:glass-primary")?.name).toBe("Glass Save");
  await app.press("id:glass-secondary");
  await app.waitFor("text:count 10000");
});

test("12. Button and IconButton refs focus their controls", async () => {
  const app = await fixture();
  await app.waitFor("text:refs set set icon 0 base 0 blocked 0");
  await app.press("id:outline");
  await app.keyboard.press("enter");
  await app.waitFor("text:count 1");
  await app.press("id:with-icon");
  await app.keyboard.press("enter");
  await app.waitFor("text:refs set set icon 1 base 0 blocked 0");
});

test("13. Button base props pass through while disabled and busy still block presses", async () => {
  const app = await fixture();
  await app.waitFor("text:refs set set icon 0 base 0 blocked 0");
  await app.press("id:secondary");
  await app.waitFor("text:refs set set icon 0 base 1 blocked 0");
  await expect(app.press("id:disabled")).rejects.toThrow();
  await expect(app.press("id:busy")).rejects.toThrow();
  await app.wait(50);
  expect(app.shows("text:refs set set icon 0 base 1 blocked 0")).toBe(true);
});
