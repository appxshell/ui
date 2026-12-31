// ListRow's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";

async function fixture(platform: "ios" | "macos" = "macos", theme = "shellui") {
  const app = await open("./list-row.fixture.tsx", { storage: { theme }, platform });
  await app.waitFor("id:state");
  return app;
}

test("1. it is reported as a button named by its title and subtitle", async () => {
  const app = await fixture();
  const node = app.accessibility("id:inbox");
  expect(node?.role).toBe("button");
  expect(node?.name).toContain("Inbox");
  expect(node?.name).toContain("3 unread");
});

test("2. a press runs the action once", async () => {
  const app = await fixture();
  await app.press("id:sent");
  await app.waitFor("text:current sent count 1");
});

test("3. Tab reaches it and Return presses it on the desktop", async () => {
  const app = await fixture();
  await app.keyboard.press("tab");
  await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await app.waitFor("text:current sent count 1");
});

test("4. selected is reported and drawn; a row at rest draws no fill", async () => {
  const app = await fixture();
  expect(app.accessibility("id:inbox")?.selected).toBe(true);
  expect(app.accessibility("id:sent")?.selected).toBe(false);
  expect(app.viewStyle("id:inbox")?.backgroundColor).toBeDefined();
  expect(app.viewStyle("id:short")?.backgroundColor).toBeUndefined();
});

test("5. disabled takes no press and is reported", async () => {
  const app = await fixture();
  expect(app.enabled("id:disabled")).toBe(false);
  expect(app.accessibility("id:disabled")?.disabled).toBe(true);
});

test("6. a long title wraps instead of truncating", async () => {
  const app = await fixture("ios");
  const long = app.layout("id:long");
  const short = app.layout("id:short");
  expect(long && short && long.height > short.height).toBe(true);
});

test("7. the subtitle sits under the title", async () => {
  const app = await fixture();
  const title = app.layout("text:Inbox");
  const subtitle = app.layout("text:3 unread");
  expect(title && subtitle && subtitle.y > title.y).toBe(true);
});

test("8. pointer sizing on the desktop, touch sizing on a phone", async () => {
  const desktop = await fixture("macos");
  expect(desktop.layout("id:short")?.height).toBe(32);
  const phone = await fixture("ios");
  expect(phone.layout("id:short")?.height).toBe(48);
});

/** What each theme keeps around the rows of a panel: `space-popup`. */
const EDGE = { shellui: 4, apple: 5, winui: 4, material: 4 };

for (const [theme, edge] of Object.entries(EDGE)) {
  test(`9. ${theme}: a row keeps the distance of a panel, its corners are concentric and its text lines up`, async () => {
    const app = await fixture("macos", theme);
    const box = (id: string) => {
      const found = app.layout(id);
      if (!found) throw new Error(id + " is not laid out");
      return found;
    };
    const [group, first, next] = [box("id:group"), box("id:inbox"), box("id:sent")];
    expect([first.x - group.x, first.y - group.y]).toEqual([edge, edge]);
    expect(group.x + group.width - first.x - first.width).toBe(edge);
    expect(next.y - first.y - first.height).toBe(2);
    expect(box("text:Inbox").x).toBe(box("id:heading").x);
    const corner = (id: string) => app.viewStyle(id)?.cornerRadii?.[0] ?? 0;
    expect(corner("id:card") - corner("id:inbox")).toBe(edge);
  });

  test(`10. ${theme}: being selected does not move the text`, async () => {
    const app = await fixture("macos", theme);
    const rest = app.layout("text:Sent")?.x;
    await app.press("id:sent");
    await app.waitFor("text:current sent count 1");
    expect(app.layout("text:Sent")?.x).toBe(rest);
  });
}

test("11. ref focuses the row", async () => {
  const app = await fixture();
  await app.waitFor("text:ref set base 0 blocked 0");
  await app.press("id:focus-ref");
  await app.keyboard.press("enter");
  await app.waitFor("text:current sent count 1");
});

test("12. base press hook passes through and disabled keeps blocking", async () => {
  const app = await fixture();
  await app.waitFor("text:ref set base 0 blocked 0");
  await app.press("id:inbox");
  await app.waitFor("text:ref set base 1 blocked 0");
  await expect(app.press("id:disabled")).rejects.toThrow();
  await app.wait(50);
  expect(app.shows("text:ref set base 1 blocked 0")).toBe(true);
});

test("13. without onPress it is plain text: no button, no answer to the pointer", async () => {
  const app = await fixture();
  expect(app.accessibility("id:short")?.role).not.toBe("button");
  await app.hover("id:short");
  expect(app.viewStyle("id:short")?.backgroundColor).toBeUndefined();
});

test("14. a control in the row takes its own press", async () => {
  const app = await fixture();
  await app.press("id:task-check");
  await app.waitFor("text:done true sync false");
  expect(app.shows("text:current inbox count 0")).toBe(true);
  await app.press("id:task");
  await app.waitFor("text:current inbox count 10");
  await app.press("id:setting-switch");
  await app.waitFor("text:done true sync true");
});

test("15. children replace the lines and the title stays the name", async () => {
  const app = await fixture();
  expect(app.shows("text:Ada Lovelace")).toBe(true);
  expect(app.accessibility("id:custom")?.name).toBe("Ada");
});

test("16. a dragged row fades and its title follows the pointer; the marks move no row", async () => {
  const app = await fixture();
  const rest = app.layout("id:drop-second");
  const step = (rest?.y ?? 0) - (app.layout("id:drop-first")?.y ?? 0);
  expect(app.viewStyle("id:drop-first-drag")?.opacity ?? 1).toBe(1);
  await app.dragAndHold("id:drop-first", { x: 0, y: step - 6 });
  await app.waitFor("text:mark before");
  expect(app.viewStyle("id:drop-first-drag")?.opacity).toBeCloseTo(0.4);
  expect(app.texts("text:First").length).toBe(2);
  expect(app.layout("id:drop-second")).toEqual(rest);
  await app.drop();
  await app.waitFor("text:mark none");
  expect(app.texts("text:First").length).toBe(1);
});
