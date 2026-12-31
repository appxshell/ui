// Input's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";

async function fixture(platform: "ios" | "macos" = "macos", theme = "shellui") {
  const app = await open("./input.fixture.tsx", { storage: { theme }, platform });
  await app.waitFor("id:echo");
  return app;
}

/** The container: the view around the input the test id names. */
const box = (id: string) => `id:${id}-container`;

test("1. it is reported as a text field named by its label", async () => {
  const app = await fixture();
  // NSH's headless tree reports no role for Input (the platforms report a text field); the label
  // and value are what it shows. Recorded for NSH in docs/ARCHITECTURE.md, "M0 results".
  const node = app.accessibility("id:name");
  expect(node?.label).toBe("Name");
  expect(app.value("id:name")).toBe("");
});

test("2. typing changes the value and reports each change", async () => {
  const app = await fixture();
  await app.type("id:name", "Ada");
  await app.waitFor("text:name Ada");
  expect(app.value("id:name")).toBe("Ada");
});

test("3. the placeholder shows while it is empty", async () => {
  const app = await fixture();
  expect(app.shows("text:Your name")).toBe(true);
});

test("4. Return submits the value", async () => {
  const app = await fixture();
  await app.type("id:name", "Grace");
  await app.submit("id:name");
  await app.waitFor("text:submitted Grace");
});

test("5. disabled and read-only take no typing; read-only keeps its text", async () => {
  const app = await fixture();
  expect(app.enabled("id:disabled")).toBe(false);
  expect(app.enabled("id:readonly")).toBe(false);
  expect(app.value("id:readonly")).toBe("Kept");
});

test("6. invalid draws the destructive edge", async () => {
  const app = await fixture();
  const plain = app.viewStyle(box("plain"))?.borderColors?.[0];
  const invalid = app.viewStyle(box("invalid"))?.borderColors?.[0];
  expect(invalid).toBeDefined();
  expect(invalid).not.toBe(plain);
});

test("7. a field has a line around it, on glass and in a theme's own fill", async () => {
  for (const app of await Promise.all([fixture("macos", "apple"), fixture("macos", "shellui")])) {
    const edge = (id: string) => app.viewStyle(box(id))?.borderColors?.[0];
    expect(app.viewStyle(box("plain"))?.borderWidths).toEqual([1, 1, 1, 1]);
    expect(edge("plain")).not.toMatch(/00$/);
    expect(edge("invalid")).not.toBe(edge("plain"));
  }
});

test("7. a theme can leave the line out until the field is invalid", async () => {
  const app = await fixture("macos", "material");
  const edge = (id: string) => app.viewStyle(box(id))?.borderColors ?? [];
  expect(new Set(edge("plain")).size).toBe(1);
  expect(edge("plain")[0]).toMatch(/00$/);
  expect(new Set(edge("invalid")).size).toBe(1);
  expect(edge("invalid")[0]).not.toMatch(/00$/);
});

test("8. pointer sizing on the desktop, touch sizing on a phone", async () => {
  const desktop = await fixture("macos");
  expect(desktop.layout(box("plain"))?.height).toBe(32);
  const phone = await fixture("ios");
  expect(phone.layout(box("plain"))?.height).toBe(44);
});

test("9. leading and trailing content shows beside the input", async () => {
  const app = await fixture();
  const field = app.layout("id:slots");
  const before = app.layout("text:$");
  const after = app.layout("text:USD");
  expect(before && field && before.x < field.x).toBe(true);
  expect(after && field && after.x > field.x).toBe(true);
});

test("10. an unlabeled field takes the enclosing Field label as its accessible name", async () => {
  const app = await fixture();
  expect(app.accessibility("id:field-named")?.label).toBe("Display name");
});

test("11. a disabled Field dims the whole control to half opacity", async () => {
  const app = await fixture();
  expect(app.viewStyle("id:field-disabled-container")?.effectiveOpacity).toBe(0.5);
});

test("12. pressing a single-target field label focuses the input", async () => {
  const app = await fixture();
  await app.press("id:focus-field-label");
  await app.keyboard.press("a");
  await app.waitUntil(() => app.value("id:field-focus") === "a");
});

test("13. pressing a disabled field label does not focus or edit it", async () => {
  const app = await fixture();
  await app.press("id:disabled-field-label");
  await app.keyboard.press("z");
  await app.wait(50);
  expect(app.value("id:field-disabled")).toBe("Locked");
});

test("14. required mark is not in the accessibility tree", async () => {
  const app = await fixture();
  const tree = JSON.stringify(app.accessibility());
  expect(tree).not.toContain('"*"');
  expect(app.accessibility("id:required")?.label).toBe("Required name");
});

test("15. a Shell UI field is a capsule, and one of several lines a rounded box", async () => {
  const [shell, apple] = await Promise.all([fixture("macos", "shellui"), fixture("macos", "apple")]);
  expect(shell.viewStyle(box("plain"))?.cornerRadii?.[0]).toBe(999);
  expect(shell.viewStyle(box("several"))?.cornerRadii?.[0]).toBe(16);
  expect(apple.viewStyle(box("several"))?.cornerRadii?.[0]).toBe(apple.viewStyle(box("plain"))?.cornerRadii?.[0]);
});

test("16. clearing the text keeps the focus in the field", async () => {
  const app = await fixture();
  await app.press("label:Clear");
  await app.waitUntil(() => app.value("id:search") === "");
  await app.keyboard.press("a");
  await app.waitUntil(() => app.value("id:search") === "a");
});

test("17. a field reports taking and losing the focus", async () => {
  const app = await fixture();
  await app.type("id:plain", "a");
  await app.waitFor("text:focus +plain");
  await app.type("id:several", "b");
  await app.waitFor("text:focus +plain -plain +several");
});

test("18. the selection is reported as it moves, by typing and by the app", async () => {
  const app = await fixture();
  await app.type("id:range", "hello!");
  await app.waitFor("text:range 6-6");
  await app.press("id:pick-start");
  await app.waitFor("text:range 0-2");
});

test("19. the place of the caret in the window is reported as it moves", async () => {
  const app = await fixture();
  const caret = () => Number(app.accessibility("id:caret-echo")?.name);
  await app.type("id:range", "hello!");
  await app.waitUntil(() => caret() > 0);
  const before = caret();
  await app.type("id:range", "hello, world!");
  await app.waitUntil(() => caret() > before);
});
