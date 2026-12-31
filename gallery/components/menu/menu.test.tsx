// Menu acceptance tests.

import { expect, open, test } from "nsh/test";

test("1. trigger opens menu and selecting an item runs onSelect and closes menu", async () => {
  const app = await open("./menu.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:menu-trigger");
  await app.press("id:menu-trigger");
  await app.waitFor("id:item-rename");
  expect(app.shows("text:⌘R")).toBe(true);
  await app.press("id:item-rename");
  await app.waitFor("text:chosen rename");
  await app.waitUntil(() => !app.shows("id:item-rename"));
});

test("2. disabled item refuses activation", async () => {
  const app = await open("./menu.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:menu-trigger");
  await app.press("id:menu-trigger");
  await app.waitFor("id:item-disabled");
  expect(app.enabled("id:item-disabled")).toBe(false);
});

test("3. checked items stay open, so several can be set in one go", async () => {
  const app = await open("./menu.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:menu-trigger");
  await app.press("id:menu-trigger");
  await app.waitFor("id:item-pin");
  await app.press("id:item-pin");
  await app.waitFor("text:pinned false, by date");
  await app.press("id:item-by-name");
  await app.waitFor("text:pinned false, by name");
  expect(app.shows("id:item-pin")).toBe(true);
});

for (const [kind, opens] of [
  ["menu", "live-trigger"],
  ["context", "live-context"],
  ["sub", "live-sub-trigger"],
] as const) {
  test(`4. items made from a signal follow it while the ${kind} is open`, async () => {
    const app = await open("./menu.fixture.tsx", { platform: "macos" });
    await app.waitFor(`id:${opens}`);
    await (kind === "context" ? app.rightClick(`id:${opens}`) : app.press(`id:${opens}`));
    await app.waitFor(`id:${kind}-tokyo`);
    await app.press(`id:${kind}-tokyo`);
    await app.waitFor(`text:${kind} osaka-1`);
    expect(app.shows(`text:${kind} tokyo`)).toBe(true);
  });
}

for (const platform of ["macos", "windows", "linux"] as const) {
  test(`5. a field that a keyboard choice opens with autoFocus keeps the focus (${platform})`, async () => {
    const app = await open("./menu.fixture.tsx", { platform });
    await app.waitFor("id:rename-trigger");
    await app.keyboard.press("tab");
    await app.keyboard.press("enter");
    await app.waitFor("id:item-rename-tab");
    await app.keyboard.press("enter");
    await app.waitUntil(() => !app.shows("id:item-rename-tab"));
    await app.keyboard.press("a");
    await app.waitUntil(() => app.value("id:rename-field") === "a");
  });
}

for (const theme of ["shellui", "apple", "winui", "material"]) {
  test(`9. ${theme}: rows are set apart, and a check does not move the text`, async () => {
    const app = await open("./menu-rows.fixture.tsx", { platform: "macos", storage: { theme } });
    await app.waitFor("id:open");
    await app.press("id:open");
    await app.waitFor("id:notify");
    const [first, next] = [app.layout("id:notify")!, app.layout("id:rename")!];
    expect(next.y - first.y - first.height).toBeCloseTo(2, 3);
    expect(app.layout("role:menu")!.width).toBeGreaterThanOrEqual(240);

    const rest = app.layout("text:Notify")!.x;
    expect(rest).toBe(app.layout("text:Rename")!.x);
    await app.press("id:notify");
    await app.waitUntil(() => app.accessibility("id:notify")?.checked === "true");
    expect(app.layout("text:Notify")!.x).toBe(rest);
  });
}
