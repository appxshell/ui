import { expect, open, test } from "nsh/test";

const start = (theme: string) => open("./tabs.fixture.tsx", { storage: { theme }, platform: "macos" });

test("1. a press selects the tab and swaps the panel", async () => {
  const app = await start("shellui");
  await app.waitFor("text:Overview content");
  expect(app.accessibility("id:tabs")?.role).toBe("tablist");
  expect(app.shows("id:panel-controls")).toBe(false);
  await app.press("id:tab-controls");
  await app.waitFor("text:Controls content");
  expect(app.shows("id:panel-overview")).toBe(false);
});

test("2. the panel is a tabpanel named by its tab", async () => {
  const app = await start("shellui");
  await app.waitFor("id:panel-overview");
  const panel = () => app.accessibility("id:panel-overview");
  expect(panel()?.role).toBe("tabpanel");
  expect(panel()?.label).toBe("Overview");
});

test("3. a disabled tab does not select", async () => {
  const app = await start("shellui");
  await app.waitFor("id:tab-tokens");
  expect(app.accessibility("id:tab-tokens")?.disabled).toBe(true);
  expect(app.shows("id:panel-tokens")).toBe(false);
});

test("4. renders under apple pill and material fill", async () => {
  const apple = await start("apple");
  await apple.waitFor("text:Overview content");
  // The track is one control tall, like SegmentedControl's.
  expect(apple.layout("id:tabs")?.height).toBe(28);
  const mat = await start("material");
  await mat.waitFor("text:Overview content");
  expect(mat.shows("text:Controls")).toBe(true);
});
