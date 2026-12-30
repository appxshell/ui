import { type App, expect, type LayoutTreeNode, open, type OpenOptions, test } from "nsh/test";

const PHONE = { width: 390, height: 844, safeArea: { top: 47, bottom: 34 } };
const KEYBOARD = 336;
/** `space-popup`, and the hairline around a panel. */
const MARGIN = 4 + 1;
/** `space-row-gap`, which each row of a list has below itself: the list reaches that far below its last row. */
const ROW_GAP = 2;

async function fixture(options: OpenOptions = PHONE): Promise<App> {
  const app = await open("./phone-panels.fixture.tsx", { platform: "ios", ...options });
  await app.waitFor("text:ready");
  return app;
}

function bottomOf(app: App, selector: string): number {
  const box = app.layout(selector);
  if (!box) throw new Error(`${selector} is not on screen`);
  return box.y + box.height;
}

/** The panel at the bottom of the screen: the last root view. */
function panel(app: App): LayoutTreeNode {
  const last = app.layoutTree().at(-1);
  if (!last) throw new Error("nothing is on screen");
  return last;
}

const all = (node: LayoutTreeNode): LayoutTreeNode[] => [node, ...node.children.flatMap(all)];

test("1. the last row of every bottom panel ends above the home indicator", async () => {
  const end = PHONE.height - PHONE.safeArea.bottom - MARGIN;
  const app = await fixture();
  await app.press("id:select");
  await app.waitFor("text:Frankfurt · eu-central-1");
  await app.wait(600);
  expect(panel(app).frame.y + panel(app).frame.height).toBe(PHONE.height);
  expect(bottomOf(app, "role:option[A region whose name is longer than any phone is wide · ap-northeast-1]")).toBe(end);

  const calendar = await fixture();
  await calendar.press("id:date");
  await calendar.waitFor("text:24");
  await calendar.wait(600);
  const content = panel(calendar).children[0]?.frame;
  expect((content?.y ?? 0) + (content?.height ?? 0)).toBe(end);

  const menu = await fixture();
  await menu.press("id:menu");
  await menu.waitFor("id:menu-last");
  await menu.wait(600);
  expect(bottomOf(menu, "id:menu-last")).toBe(end);

  const context = await fixture();
  await context.longPress("id:context");
  await context.waitFor("id:context-last");
  await context.wait(600);
  expect(bottomOf(context, "id:context-last")).toBe(end);
});

test("2. a panel clears the keyboard, and a long list the top of the screen", async () => {
  const app = await fixture({ ...PHONE, keyboardHeight: KEYBOARD });
  await app.press("id:many");
  await app.waitFor("text:Option 1");
  await app.wait(600);
  const list = all(panel(app)).find((node) => node.type === "scroll");
  expect(panel(app).frame.y).toBe(PHONE.safeArea.top);
  expect((list?.frame.y ?? 0) + (list?.frame.height ?? 0)).toBe(PHONE.height - KEYBOARD - MARGIN + ROW_GAP);

  const sheet = await fixture({ ...PHONE, keyboardHeight: KEYBOARD });
  await sheet.press("id:sheet");
  await sheet.waitFor("id:sheet-last");
  await sheet.wait(600);
  expect(bottomOf(sheet, "id:sheet-last")).toBeLessThan(PHONE.height - KEYBOARD);
});

test("3. on its side a phone keeps its rows clear of the notch", async () => {
  const app = await fixture({ width: 844, height: 390, safeArea: { left: 47, right: 47, bottom: 21 } });
  await app.press("id:select");
  await app.waitFor("text:Frankfurt · eu-central-1");
  await app.wait(600);
  const list = all(panel(app)).find((node) => node.type === "scroll")?.frame;
  expect(panel(app).frame.width).toBe(844);
  expect(list?.x).toBe(47 + MARGIN);
  expect((list?.x ?? 0) + (list?.width ?? 0)).toBe(844 - 47 - MARGIN);
});

test("4. a menu stays at its trigger where a tablet is wide", async () => {
  const app = await fixture({ width: 1024, height: 1366, safeArea: { top: 24, bottom: 20 } });
  await app.press("id:menu");
  await app.waitFor("id:menu-last");
  await app.wait(600);
  expect(panel(app).frame.width).toBeLessThan(400);
  expect(bottomOf(app, "id:menu-last") + MARGIN).toBe(panel(app).frame.y + panel(app).frame.height);
});

test("5. a day is as wide as it is high, however wide the panel is", async () => {
  const app = await fixture();
  await app.press("id:date");
  await app.waitFor("text:24");
  await app.wait(600);
  const text = app.layout("text:24");
  const around = all(panel(app)).filter(
    ({ frame }) => text && frame.height === 44 && frame.x <= text.x && frame.x + frame.width >= text.x + text.width,
  );
  const row = around.filter(({ frame }) => text && frame.y <= text.y && frame.y + 44 >= text.y + text.height);
  expect(Math.min(...row.map(({ frame }) => frame.width))).toBe(44);
});

test("6. the chips of a field wrap inside it, and a long one is cut short", async () => {
  const app = await fixture();
  const first = app.layout("text:Singapore · ap-southeast-1");
  const second = app.layout("text:Frankfurt · eu-central-1");
  expect(second?.y ?? 0).toBeGreaterThan(first?.y ?? 0);
  expect(second?.x).toBe(first?.x);
  for (const id of ["regions", "long"]) {
    const field = all(app.layoutTree()[0] as LayoutTreeNode).find((node) => node.testID === id);
    if (!field) throw new Error(`${id} is not on screen`);
    const right = field.frame.x + field.frame.width;
    for (const node of all(field)) expect(node.frame.x + node.frame.width).toBeLessThanOrEqual(right);
    expect(app.layout(`id:${id}-input`)?.width ?? 0).toBeGreaterThanOrEqual(36);
  }
});

test("7. the search field of a list grows with the system's text", async () => {
  const field = async (options: OpenOptions) => {
    const app = await fixture(options);
    await app.press("id:many");
    await app.waitFor("text:Option 1");
    await app.wait(600);
    const input = all(panel(app)).findLast((node) => node.type === "input");
    const option = app.layout("role:option[Option 1]");
    return { input: input?.frame.height ?? 0, option: option?.height ?? 0 };
  };
  const DESKTOP: OpenOptions = { platform: "macos", width: 390, height: 844 };
  const plain = await field(DESKTOP);
  expect(plain.input).toBe(plain.option);
  const large = await field({ ...DESKTOP, fontScale: 2 });
  expect(large.input).toBeGreaterThanOrEqual(large.option);
  expect(large.option).toBeGreaterThan(plain.option);
});

test("8. a long option or command wraps under a finger, and stays on one line under a pointer", async () => {
  const LONG = "A region whose name is longer than any phone is wide · ap-northeast-1";
  const heights = async (options: OpenOptions) => {
    const app = await fixture(options);
    await app.press("id:select");
    await app.waitFor("text:Frankfurt · eu-central-1");
    await app.wait(600);
    const option = app.layout(`role:option[${LONG}]`)?.height ?? 0;
    const short = app.layout("role:option[Frankfurt · eu-central-1]")?.height ?? 0;
    const menu = await fixture(options);
    await menu.press("id:long-menu");
    await menu.waitFor("id:menu-long");
    await menu.wait(600);
    return { option, short, command: menu.layout("id:menu-long")?.height ?? 0 };
  };
  const phone = await heights(PHONE);
  expect(phone.short).toBe(44);
  expect(phone.option).toBeGreaterThan(phone.short);
  const large = await heights({ ...PHONE, fontScale: 2 });
  expect(large.option).toBeGreaterThan(phone.option);
  expect(large.command).toBeGreaterThan(phone.short);
  const desktop = await heights({ platform: "macos", width: 390, height: 844 });
  expect(desktop.option).toBe(desktop.short);
  expect(desktop.command).toBe(desktop.short);
});
