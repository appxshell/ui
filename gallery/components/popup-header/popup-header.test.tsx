import { type App, expect, type LayoutTreeNode, open, test } from "nsh/test";

const PHONE = { width: 390, height: 844, safeArea: { top: 47, bottom: 34 } };
const KINDS = ["menu", "context", "select", "combobox"] as const;

const all = (node: LayoutTreeNode): LayoutTreeNode[] => [node, ...node.children.flatMap(all)];

async function show(kind: string, platform: "macos" | "ios"): Promise<App> {
  const app = await open("./popup-header.fixture.tsx", platform === "ios" ? { platform, ...PHONE } : { platform });
  await app.waitFor("text:ready");
  if (kind === "context") await (platform === "ios" ? app.longPress("id:context") : app.rightClick("id:context"));
  else await app.press(kind === "combobox" ? "id:combobox-input" : `id:${kind}`);
  await app.waitFor("text:Row 2");
  await app.wait(600);
  return app;
}

/** Where the rows of what opened scroll. */
function rowsOf(app: App): LayoutTreeNode {
  const last = app.layoutTree().at(-1);
  const list = last && all(last).find((node) => node.type === "scroll");
  if (!list) throw new Error("no rows are on screen");
  return list;
}

function top(app: App, selector: string): number {
  const box = app.layout(selector);
  if (!box) throw new Error(`${selector} is not on screen`);
  return box.y;
}

for (const platform of ["macos", "ios"] as const) {
  for (const kind of KINDS) {
    test(`1. the header of a ${kind} stays above its rows while they scroll (${platform})`, async () => {
      const app = await show(kind, platform);
      const title = app.layout("role:header[Move to]");
      if (!title) throw new Error("the title is not on screen");
      expect(title.y + title.height).toBeLessThanOrEqual(rowsOf(app).frame.y);
      const row = top(app, "text:Row 2");
      await app.scroll("text:Row 2", 60);
      await app.wait(300);
      expect(top(app, "text:Row 2")).toBeLessThan(row);
      expect(top(app, "role:header[Move to]")).toBe(title.y);
    });
  }
}

test("2. the header of a searchable select is above the search field", async () => {
  const app = await show("select", "macos");
  const field = app
    .layoutTree()
    .flatMap(all)
    .find((node) => node.type === "input" && node.testID !== "combobox-input");
  if (!field) throw new Error("the search field is not on screen");
  const title = app.layout("role:header[Move to]");
  if (!title) throw new Error("the title is not on screen");
  expect(title.y + title.height).toBeLessThanOrEqual(field.frame.y);
});

test("3. a header follows its signal, and leaves no room when it is gone", async () => {
  const app = await show("menu", "macos");
  await app.press("text:Row 1");
  await app.waitFor("role:header[Copy to]");
  const withTitle = top(app, "text:Row 2");
  await app.press("text:Row 2");
  await app.waitUntil(() => !app.shows("text:Copy to"));
  await app.wait(300);
  expect(top(app, "text:Row 2")).toBeLessThan(withTitle);
});

test("4. an element is shown as it is", async () => {
  const app = await open("./popup-header.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:ready");
  await app.press("id:element");
  await app.waitFor("text:Only row");
  await app.wait(600);
  expect(app.layout("id:own")?.height).toBe(30);
  expect(app.shows("role:header")).toBe(false);
});
