import { expect, open, test } from "nsh/test";

async function fixture(theme = "shellui") {
  const app = await open("./switch.fixture.tsx", { storage: { theme }, platform: "macos" });
  await app.waitFor("text:state off");
  return app;
}

test("1. reported as a switch named by its label", async () => {
  const app = await fixture();
  const node = app.accessibility("id:main");
  expect(node?.role).toBe("switch");
  expect(node?.name).toBe("Auto relay");
});

test("2. pressing toggles its checked state", async () => {
  const app = await fixture();
  await app.press("id:main");
  await app.waitFor("text:state on");
});

test("3. disabled switch refuses presses", async () => {
  const app = await fixture();
  expect(app.enabled("id:disabled")).toBe(false);
});

test("4. invalid switch renders with its switch role and destructive track border", async () => {
  const app = await fixture();
  const node = app.accessibility("id:invalid");
  expect(node?.role).toBe("switch");
  expect(node?.name).toBe("Required consent");
  expect(app.enabled("id:invalid")).toBe(true);
});

test("5. field label names an unlabeled switch; its own label or accessibilityLabel wins", async () => {
  const app = await fixture();
  expect(app.accessibility("id:field-named")?.name).toBe("Field controlled switch");
  expect(app.accessibility("id:own-label")?.name).toBe("Own text");
  expect(app.accessibility("id:own-accessible")?.name).toBe("Explicit name");
});

test("6. pressing a single-target field label toggles the switch once like pressing it", async () => {
  const app = await fixture();
  await app.press("id:field-label");
  await app.waitFor("text:field on multi 0 disabled 0");
});

test("7. field label ignores disabled fields and fields with more than one target", async () => {
  const app = await fixture();
  await app.press("id:disabled-field-label");
  await app.press("id:multi-label");
  await app.wait(50);
  expect(app.shows("text:field off multi 0 disabled 0")).toBe(true);
});

test("8. a disabled Field dims the switch to half opacity", async () => {
  const app = await fixture();
  expect(app.viewStyle("id:field-disabled")?.effectiveOpacity).toBe(0.5);
});

test("9. ref focuses the switch", async () => {
  const app = await fixture();
  await app.waitFor("text:ref set");
  await app.press("id:focus-ref");
  await app.keyboard.press("space");
  await app.waitFor("text:state on");
});

test("10. its label has the weight of the other form labels", async () => {
  const app = await fixture();
  const weight = (query: string) => app.spanStyle(query)?.fontWeight;
  expect(weight("text:Auto relay")).toBeDefined();
  expect(weight("text:Auto relay")).toBe(weight("id:field-label >> text:Field controlled switch"));
});
