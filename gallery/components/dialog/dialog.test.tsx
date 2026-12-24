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

test("3. alertdialog renders confirmation copy without close icon by default", async () => {
  const app = await open("./dialog.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:open-alert");
  await app.press("id:open-alert");
  await app.waitFor("text:Revoke host key?");
  expect(app.shows("text:This action cannot be undone.")).toBe(true);
  expect(app.shows("id:alert-dlg-close")).toBe(false);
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
