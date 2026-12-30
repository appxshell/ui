// Dialog acceptance tests.

import { expect, open, test } from "nsh/test";

test("1. opening displays modal content and confirming closes it", async () => {
  const app = await open("./dialog.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:open-dialog");
  expect(app.shows("text:Pair new device")).toBe(false);
  await app.press("id:open-dialog");
  await app.waitFor("text:Pair new device");
  expect(app.shows("text:Fingerprint: ed25519:7f3a…9c10")).toBe(true);
  await app.press("id:dlg-confirm");
  await app.waitFor("text:confirmed");
  await app.waitUntil(() => !app.shows("text:Pair new device"));
});

test("2. close button dismisses an open dialog", async () => {
  const app = await open("./dialog.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:open-dialog");
  await app.press("id:open-dialog");
  await app.waitFor("id:dlg-close");
  await app.press("id:dlg-close");
  await app.waitUntil(() => !app.shows("text:Pair new device"));
});

test("3. a long body scrolls between the title and the footer", async () => {
  const app = await open("./dialog.fixture.tsx", { platform: "macos", width: 800, height: 600 });
  await app.waitFor("id:open-long");
  await app.press("id:open-long");
  await app.waitFor("id:long-accept");
  const accept = app.layout("id:long-accept")!;
  expect(accept.y + accept.height).toBeLessThan(600);
  expect(app.layout("text:Clause 60")!.y).toBeGreaterThan(600);
  expect(app.layout("text:Terms")!.y).toBeGreaterThan(0);
});

test("4. dialog title is a level-2 heading", async () => {
  const app = await open("./dialog.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:open-dialog");
  await app.press("id:open-dialog");
  await app.waitFor("id:dlg-close");
  const title = app.accessibility("text:Pair new device");
  expect(title?.role).toBe("header");
  expect(title?.level).toBe(2);
});

test("5. close button name follows locale live and follows script tags", async () => {
  const app = await open("./dialog.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:open-dialog");
  await app.press("id:open-dialog");
  await app.waitFor("id:dlg-close");
  expect(app.accessibility("id:dlg-close")?.name).toBe("Close");
  await app.press("id:dlg-locale-zh");
  await app.waitUntil(() => app.accessibility("id:dlg-close")?.name === "关闭");
  await app.press("id:dlg-locale-tw");
  await app.waitUntil(() => app.accessibility("id:dlg-close")?.name === "關閉");
});

test("6. Escape on unsaved work asks first, and only discarding closes both", async () => {
  const app = await open("./dialog.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:open-draft");
  await app.press("id:open-draft");
  await app.waitFor("id:draft-text");
  await app.keyboard.press("Escape");
  await app.waitFor("text:Discard this note?");
  await app.press("id:discard-cancel");
  await app.waitUntil(() => !app.shows("text:Discard this note?"));
  expect(app.shows("id:draft-text")).toBe(true);
  await app.keyboard.press("Escape");
  await app.waitFor("id:discard-confirm");
  await app.press("id:discard-confirm");
  await app.waitUntil(() => !app.shows("id:draft-text"));
});

test("7. a press outside closes it", async () => {
  const app = await open("./dialog.fixture.tsx", { platform: "macos", width: 800, height: 600 });
  await app.waitFor("id:open-dialog");
  await app.press("id:open-dialog");
  await app.waitFor("id:dlg-close");
  await app.press("id:dlg-backdrop", { position: { x: 20, y: 20 } });
  await app.waitUntil(() => !app.shows("text:Pair new device"));
});

test("8. built-in words are in the first of the user's languages ui has, whatever the region's formats", async () => {
  const closeName = async (locale: string, languages: string[]) => {
    const app = await open("./dialog.fixture.tsx", { platform: "macos", locale, localeSettings: { languages } });
    await app.waitFor("id:open-dialog");
    await app.press("id:open-dialog");
    await app.waitFor("id:dlg-close");
    return app.accessibility("id:dlg-close")?.name;
  };
  expect(await closeName("zh-CN", ["en-US", "zh-Hans-CN"])).toBe("Close");
  expect(await closeName("en-US", ["fr-FR", "zh-Hant-TW", "en-US"])).toBe("關閉");
  expect(await closeName("fr-FR", ["fr-FR"])).toBe("Close");
});
