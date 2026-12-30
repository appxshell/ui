// Sheet acceptance tests.

import { expect, open, test } from "nsh/test";

test("1. opening displays drawer content and close button dismisses both uncontrolled and controlled sheets", async () => {
  const app = await open("./sheet.fixture.tsx", { platform: "macos" });
  // Uncontrolled defaultOpen sheet renders immediately and its close button dismisses it
  await app.waitFor("text:Quick preview");
  await app.press("id:uncontrolled-sheet-close");
  await app.waitUntil(() => !app.shows("text:Quick preview"));

  await app.waitFor("id:open-sheet");
  expect(app.shows("text:Connection inspector")).toBe(false);
  await app.press("id:open-sheet");
  await app.waitFor("text:Connection inspector");
  expect(app.shows("text:Cipher: ChaCha20-Poly1305")).toBe(true);
  await app.press("id:sheet-close");
  await app.waitUntil(() => !app.shows("text:Connection inspector"));
});

test("4. sheet title is a level-2 heading", async () => {
  const app = await open("./sheet.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:Quick preview");
  await app.press("id:uncontrolled-sheet-close");
  await app.waitUntil(() => !app.shows("text:Quick preview"));
  await app.waitFor("id:open-sheet");
  await app.press("id:open-sheet");
  await app.waitFor("text:Connection inspector");
  const title = app.accessibility("text:Connection inspector");
  expect(title?.role).toBe("header");
  expect(title?.level).toBe(2);
});

test("2. left and top sheets clear macOS hidden title-bar traffic lights while right sheet stays full-height", async () => {
  const app = await open("./sheet.fixture.tsx", {
    platform: "macos",
    modules: { "nsh/desktop": { titleBar: { height: 44, left: 72, right: 0 } } },
  });
  await app.waitFor("text:Quick preview");
  await app.press("id:uncontrolled-sheet-close");
  await app.waitUntil(() => !app.shows("text:Quick preview"));
  await app.waitFor("id:open-left-sheet");

  // Right sheet: macOS traffic lights sit on the left, so right sheet stays at y = 0
  await app.press("id:open-sheet");
  await app.waitFor("id:sheet-body");
  const rightY = app.layout("text:Connection inspector")!.y;
  await app.press("id:sheet-close");
  await app.waitUntil(() => !app.shows("id:sheet-body"));

  // Left sheet: frame starts below hidden title bar (top: 44)
  await app.press("id:open-left-sheet");
  await app.waitFor("id:sheet-body");
  const leftY = app.layout("text:Connection inspector")!.y;
  expect(leftY - rightY).toBe(44);
  await app.press("id:sheet-close");
  await app.waitUntil(() => !app.shows("id:sheet-body"));

  // Top sheet: panel spans from top=0 while content pads below the 44pt hidden title bar
  await app.press("id:open-top-sheet");
  await app.waitFor("id:sheet-body");
  const topY = app.layout("text:Connection inspector")!.y;
  expect(topY - rightY).toBe(44);
  await app.press("id:sheet-close");
  await app.waitUntil(() => !app.shows("id:sheet-body"));
});

test("3. right sheet clears Windows hidden title-bar caption buttons while left sheet stays full-height", async () => {
  const app = await open("./sheet.fixture.tsx", {
    platform: "windows",
    modules: { "nsh/desktop": { titleBar: { height: 44, left: 0, right: 120 } } },
  });
  await app.waitFor("text:Quick preview");
  await app.press("id:uncontrolled-sheet-close");
  await app.waitUntil(() => !app.shows("text:Quick preview"));
  await app.waitFor("id:open-left-sheet");

  // Left sheet: Windows caption buttons sit on the right, so left sheet stays at y = 0
  await app.press("id:open-left-sheet");
  await app.waitFor("id:sheet-body");
  const leftY = app.layout("id:sheet-body")!.y;
  await app.press("id:sheet-close");
  await app.waitUntil(() => !app.shows("id:sheet-body"));

  // Right sheet: frame starts below hidden title bar (top: 44)
  await app.press("id:open-sheet");
  await app.waitFor("id:sheet-body");
  const rightY = app.layout("id:sheet-body")!.y;
  expect(rightY - leftY).toBe(44);
  await app.press("id:sheet-close");
  await app.waitUntil(() => !app.shows("id:sheet-body"));
});

test("5. a sheet with unsaved work stays and reports the try to leave", async () => {
  const app = await open("./sheet.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:Quick preview");
  await app.press("id:uncontrolled-sheet-close");
  await app.waitUntil(() => !app.shows("text:Quick preview"));
  await app.press("id:open-edit");
  await app.waitFor("text:Edit host");
  await app.keyboard.press("Escape");
  await app.waitFor("text:leaving 1");
  expect(app.shows("text:Edit host")).toBe(true);
});
