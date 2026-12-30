import { expect, open, test } from "nsh/test";

test("1. renders initial shortcut, empty placeholder, and disabled state", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:binding ctrl+shift+k");
  for (const key of ["⌃", "⇧", "K"]) expect(app.shows("text:" + key)).toBe(true);
  expect(app.shows("text:Record key…")).toBe(true);
  expect(app.enabled("id:main")).toBe(true);
  expect(app.enabled("id:disabled")).toBe(false);
});

test("2. invalid ShortcutInput inherits Field error styling", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:binding ctrl+shift+k");
  const normal = app.viewStyle("id:main-container")?.borderColors?.[0];
  const invalid = app.viewStyle("id:invalid-container")?.borderColors?.[0];
  expect(invalid).toBeDefined();
  expect(invalid).not.toBe(normal);
});

test("3. field label names an unlabeled ShortcutInput", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:binding ctrl+shift+k");
  expect(app.accessibility("id:field-named")?.name).toBe("Field shortcut");
});

test("4. pressing a single-target field label focuses the shortcut input without changing it", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:binding ctrl+shift+k");
  const rest = JSON.stringify(app.viewStyle("id:field-named-container"));
  await app.press("id:field-label");
  await app.waitUntil(() => JSON.stringify(app.viewStyle("id:field-named-container")) !== rest);
  expect(app.shows("text:other ctrl+k toggle off")).toBe(true);
});

test("5. pressing a disabled field label focuses nothing", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:binding ctrl+shift+k");
  const rest = JSON.stringify(app.viewStyle("id:field-disabled-container"));
  await app.press("id:disabled-field-label");
  await app.wait(50);
  expect(JSON.stringify(app.viewStyle("id:field-disabled-container"))).toBe(rest);
});

const pickFieldStyle = (s: ReturnType<Awaited<ReturnType<typeof open>>["viewStyle"]>) =>
  JSON.stringify({
    backgroundColor: s?.backgroundColor,
    borderWidths: s?.borderWidths,
    borderColors: s?.borderColors?.map((color, index) => ((s.borderWidths?.[index] ?? 0) > 0 ? color : null)),
  });

async function checkFieldFocus(theme: string) {
  const app = await open("./shortcut-input.fixture.tsx", { storage: { theme }, platform: "macos" });
  await app.waitFor("text:binding ctrl+shift+k");
  const shortcutRest = pickFieldStyle(app.viewStyle("id:field-named-container"));
  const referenceRest = pickFieldStyle(app.viewStyle("id:reference-container"));
  await app.press("id:field-label");
  await app.waitUntil(() => pickFieldStyle(app.viewStyle("id:field-named-container")) !== shortcutRest);
  const shortcut = pickFieldStyle(app.viewStyle("id:field-named-container"));
  expect(shortcut).not.toBe(shortcutRest);
  await app.type("id:reference", "a");
  await app.waitUntil(() => pickFieldStyle(app.viewStyle("id:reference-container")) !== referenceRest);
  expect(shortcut).toBe(pickFieldStyle(app.viewStyle("id:reference-container")));
}

test("6. field focus matches a Input in all four themes", async () => {
  await checkFieldFocus("shellui");
  await checkFieldFocus("apple");
  await checkFieldFocus("material");
  await checkFieldFocus("winui");
});

test("7. long shortcut text is clipped inside a narrow frame", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:binding ctrl+shift+k");
  expect(app.layout("text:⌃⌥⇧⌘K")?.clipped).toBe(true);
});

test("8. default placeholder follows locale while explicit placeholder wins", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:binding ctrl+shift+k");
  expect(app.shows("text:Press shortcut…")).toBe(true);
  expect(app.shows("text:Record key…")).toBe(true);
  await app.press("id:locale-zh");
  await app.waitFor("text:按下快捷键…");
  expect(app.shows("text:Record key…")).toBe(true);
  expect(app.shows("text:Press shortcut…")).toBe(false);
});

test("9. ref focuses the shortcut input", async () => {
  const app = await open("./shortcut-input.fixture.tsx", { platform: "linux" });
  await app.waitFor("text:binding ctrl+shift+k");
  await app.waitFor("text:ref set");
  const rest = JSON.stringify(app.viewStyle("id:main-container"));
  await app.press("id:focus-ref");
  await app.waitUntil(() => JSON.stringify(app.viewStyle("id:main-container")) !== rest);
  await app.keyboard.press("ctrl+j");
  await app.waitFor("text:binding ctrl+j");
});
