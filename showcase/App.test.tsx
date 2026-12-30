// The showcase pages hold together: every part of the home does its job, both pages open in every accent and appearance,
// and a phone gets one column with nothing wider than the screen.

import { expect, open, test } from "nsh/test";

const DESKTOP = { platform: "macos", width: 1440, height: 1600 } as const;

test("1. a task is added, edited, finished and deleted, and deleting can be undone", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.waitFor("id:task-list");
  await app.type("id:task-draft", "Call the bank");
  await app.press("id:task-add");
  await app.waitFor("id:task-11");
  expect(app.shows("id:progress-count")).toBe(true);
  const before = app.texts("id:progress-count").join();
  await app.press("id:task-check-11");
  await app.waitUntil(() => !app.shows("id:task-11"));
  expect(app.texts("id:progress-count").join()).not.toBe(before);

  await app.press("id:task-2");
  await app.press("id:detail-delete");
  await app.waitUntil(() => !app.shows("id:task-2"));
  await app.press("text:Undo");
  await app.waitFor("id:task-2");
});

test("2. the sidebar and the search narrow the list", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.waitFor("id:task-1");
  await app.press("id:scope-upcoming");
  await app.waitFor("id:task-6");
  expect(app.shows("id:task-1")).toBe(false);
  await app.press("id:scope-reading");
  await app.waitFor("id:task-5");
  expect(app.shows("id:task-6")).toBe(false);
  await app.press("id:scope-all");
  await app.type("id:search", "lamp");
  await app.waitUntil(() => !app.shows("id:task-5"));
  expect(app.shows("id:task-7")).toBe(true);
});

test("3. a project needs a name, and clearing asks first", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.press("id:project-new");
  await app.waitFor("id:project-create");
  await app.press("id:project-create");
  await app.waitFor("text:Enter a name first.");
  await app.type("id:project-name", "Garden");
  await app.press("id:project-create");
  await app.waitFor("id:scope-project-4");

  await app.press("id:scope-today");
  await app.press("id:task-state-done");
  await app.waitFor("id:task-8");
  await app.press("id:task-more");
  await app.press("id:clear-done");
  await app.press("id:clear-confirm");
  await app.waitUntil(() => !app.shows("id:task-8"));
});

test("4. the timer runs from its button, and syncing shows its progress", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.waitFor("text:25:00");
  await app.press("id:focus-toggle");
  await app.waitFor("text:24:59");
  await app.press("id:focus-reset");
  await app.waitFor("text:25:00");
  await app.press("id:sync");
  await app.waitFor("id:schedule-loading");
  await app.waitUntil(() => !app.shows("id:schedule-loading"));
});

test("5. the settings change theme, accent and appearance on both pages", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.waitFor("id:home");
  await app.press("id:bench-settings");
  await app.waitFor("id:bench-accent-ops");
  await app.press("id:bench-density-compact");
  await app.waitUntil(() => app.layout("id:bench-density")?.height === 24);
  await app.press("id:bench-density-auto");
  for (const choice of ["accent-ops", "appearance-dark", "theme-winui", "motion-none", "locale-zh-CN"])
    // oxlint-disable-next-line no-await-in-loop -- one press after another, as a person does
    await app.press(`id:bench-${choice}`);
  await app.waitFor("text:每日提醒");
  await app.keyboard.press("escape");
  await app.press("id:open-website");
  await app.waitFor("id:page-hero");
  await app.press("id:open-app");
  await app.waitUntil(() => !app.shows("id:landing"));
  expect(app.shows("id:sidebar")).toBe(true);
});

test("6. a phone gets one column, with details in a sheet and nothing wider than the screen", async () => {
  const app = await open("./App.tsx", { platform: "ios" });
  await app.waitFor("id:task-list");
  const screen = app.layout("id:home")?.width ?? 0;
  for (const card of ["focus", "task-list", "progress-card", "schedule-card", "reminders-card", "note-card"])
    expect(app.layout(`id:${card}`)?.width).toBeLessThanOrEqual(screen);
  expect(app.shows("id:task-detail")).toBe(false);
  await app.press("id:task-3");
  await app.waitFor("id:task-detail");
  await app.keyboard.press("escape");

  await app.press("id:home-navigation");
  await app.press("id:open-website");
  await app.waitFor("id:page-hero");
  for (const section of ["page-hero", "page-demo", "page-focus", "page-features", "page-close"])
    expect(app.layout(`id:${section}`)?.width).toBeLessThanOrEqual(screen);
});

test("7. a phone searches in a glass bar at the foot of the page, and adds a task from there", async () => {
  const app = await open("./App.tsx", { platform: "ios" });
  await app.waitFor("id:home-search");
  // Glass is translucent: `#rrggbbaa` with less than full opacity.
  expect(app.viewStyle("id:home-search-container")?.backgroundColor).toMatch(/^#[0-9a-f]{6}(?!ff)[0-9a-f]{2}$/i);
  await app.type("id:home-search", "dentist");
  await app.waitUntil(() => !app.shows("id:task-1"));
  expect(app.shows("id:task-3")).toBe(true);
  expect(app.shows("id:focus")).toBe(false);
  // The bar rises with the keyboard for its own field, and makes way for one of the page, which it would cover.
  await app.setKeyboardHeight(300);
  expect(app.shows("id:home-foot")).toBe(true);
  await app.press("id:home-new");
  await app.waitUntil(() => !app.shows("id:home-foot"));
  await app.setKeyboardHeight(0);
  await app.waitFor("id:home-foot");
  await app.keyboard.press("a");
  await app.keyboard.press("enter");
  await app.waitFor("id:task-11");
});

test("8. the sidebar and the content share the window's title bar, and hiding the sidebar gives its place away", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.waitFor("id:sidebar");
  const top = (id: string) => app.layout(`id:${id}`)?.y;
  expect(top("sidebar")).toBe(0);
  expect(top("home-content")).toBe(0);
  const beside = app.layout("id:home-content")?.width ?? 0;
  await app.press("id:sidebar-hide");
  await app.waitUntil(() => !app.shows("id:sidebar"));
  expect(app.layout("id:home-content")?.width).toBe(beside + 240);
  await app.keyboard.press("mod+b");
  await app.waitFor("id:sidebar");
  expect(app.layout("id:home-content")?.width).toBe(beside);
});

test("9. both pages open in every theme with its own accent, and the settings stay open meanwhile", async () => {
  const app = await open("./App.tsx", DESKTOP);
  const everyTheme = async () => {
    await app.press("id:bench-settings");
    await app.waitFor("id:bench-accent-theme");
    await app.press("id:bench-accent-theme");
    for (const theme of ["apple", "winui", "material", "shellui"]) {
      // oxlint-disable-next-line no-await-in-loop -- one theme shows at a time
      await app.press(`id:bench-theme-${theme}`);
      expect(app.shows(`id:bench-theme-${theme}`)).toBe(true);
    }
    await app.keyboard.press("escape");
  };
  await everyTheme();
  await app.press("id:open-website");
  await app.waitFor("id:page-hero");
  await everyTheme();
});

for (const theme of ["shellui", "apple", "winui", "material"])
  test(`10. ${theme}: the block on a picture runs parallel to the corners around it`, async () => {
    const app = await open("./App.tsx", DESKTOP);
    const parallel = (id: string) => {
      const [frame, block] = [app.layout(`id:${id}`), app.layout(`id:${id}-block`)];
      const radius = (part: string) => app.viewStyle(`id:${part}`)?.cornerRadii?.[0] ?? 0;
      if (!frame || !block) throw new Error(`${id} is not on the page`);
      const edge = block.y - frame.y;
      expect(frame.x + frame.width - block.x - block.width).toBe(edge);
      expect(radius(`${id}-block`)).toBe(radius(id) - edge);
    };
    await app.press("id:bench-settings");
    await app.press(`id:bench-theme-${theme}`);
    await app.keyboard.press("escape");
    parallel("focus");
    await app.press("id:open-website");
    await app.waitFor("id:page-focus-panel");
    parallel("page-focus-panel");
  });

test("11. the page is in the language of the system, with its time and date formats", async () => {
  const app = await open("./App.tsx", { ...DESKTOP, locale: "zh-CN", localeSettings: { hourCycle: "h12" } });
  await app.waitFor("text:每日提醒");
  expect(app.texts("id:home-title").join()).toBe("6月10日星期三");
  expect(app.shows("text:下午2:30")).toBe(true);
  await app.press("id:scope-upcoming");
  await app.waitFor("text:2026/6/12");
  await app.press("id:bench-settings");
  await app.press("id:bench-locale-en-US");
  await app.waitFor("text:Daily reminder");
  // The app is in English now, on the same system.
  expect(app.shows("text:2026/6/12")).toBe(true);
});
