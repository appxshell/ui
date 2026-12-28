// The showcase pages hold together: every part of the home does its job, both pages open in every accent and appearance,
// and a phone gets one column with nothing wider than the screen.

import { expect, open, test } from "nsh/test";
import { MATERIAL_PRESETS } from "xshell-ui";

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
  await app.press("id:task-tabs-done");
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

test("6. the website shows every material as a cover with its own words", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.press("id:open-website");
  await app.waitFor("id:page-cover-look");
  const looks = new Set<string>();
  for (const name of MATERIAL_PRESETS) {
    // oxlint-disable-next-line no-await-in-loop -- one cover shows at a time
    await app.press(`id:page-cover-${name}`);
    looks.add(app.texts("id:page-cover-look").join());
  }
  expect(looks.size).toBe(MATERIAL_PRESETS.length);
});

test("7. a phone gets one column, with details in a sheet and nothing wider than the screen", async () => {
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
  for (const section of ["page-hero", "page-demo", "page-focus", "page-covers", "page-features", "page-close"])
    expect(app.layout(`id:${section}`)?.width).toBeLessThanOrEqual(screen);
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

test("9. the settings choose what draws the materials, and say what does", async () => {
  const app = await open("./App.tsx", DESKTOP);
  await app.press("id:bench-settings");
  await app.waitFor("id:bench-drawn");
  const drawn = () => app.texts("id:bench-drawn").join();
  await app.press("id:bench-backend-css");
  await app.waitUntil(() => drawn() === "Drawn by: bars CSS, overlays CSS");
  await app.press("id:bench-backend-native");
  await app.waitUntil(() => drawn() === "Drawn by: bars Native, overlays Native");
  await app.press("id:bench-backend-shader");
  // Overlays have no shader, so they fall back.
  await app.waitUntil(() => drawn().endsWith("overlays CSS"));
  expect(app.shows("id:sidebar")).toBe(true);
  // High contrast draws no blur at all.
  await app.press("id:bench-contrast");
  await app.waitUntil(() => drawn() === "Drawn by: bars Solid, overlays Solid");
});

test("10. both pages open in every theme with its own accent, and the settings stay open meanwhile", async () => {
  const app = await open("./App.tsx", DESKTOP);
  const everyTheme = async () => {
    await app.press("id:bench-settings");
    await app.waitFor("id:bench-accent-theme");
    await app.press("id:bench-accent-theme");
    for (const theme of ["apple", "winui", "material", "shellui"]) {
      // oxlint-disable-next-line no-await-in-loop -- one theme shows at a time
      await app.press(`id:bench-theme-${theme}`);
      expect(app.shows("id:bench-drawn")).toBe(true);
    }
    await app.keyboard.press("escape");
  };
  await everyTheme();
  await app.press("id:open-website");
  await app.waitFor("id:page-hero");
  await everyTheme();
});

for (const theme of ["shellui", "apple", "winui", "material"])
  test(`11. ${theme}: the block on a picture runs parallel to the corners around it`, async () => {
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
