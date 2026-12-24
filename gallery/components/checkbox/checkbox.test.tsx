import { expect, open, test } from "nsh/test";

async function fixture() {
  const app = await open("./checkbox.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:checked no");
  return app;
}

test("1. reported as a checkbox named by its label", async () => {
  const app = await fixture();
  const node = app.accessibility("id:main");
  expect(node?.role).toBe("checkbox");
  expect(node?.name).toBe("Remember node");
});

test("2. pressing toggles checked state", async () => {
  const app = await fixture();
  await app.press("id:main");
  await app.waitFor("text:checked yes");
});

test("3. disabled checkbox refuses presses", async () => {
  const app = await fixture();
  expect(app.enabled("id:disabled")).toBe(false);
  expect(app.shows("text:Select all")).toBe(true);
});

test("4. invalid checkbox renders with its checkbox role and stays interactive", async () => {
  const app = await fixture();
  const node = app.accessibility("id:invalid");
  expect(node?.role).toBe("checkbox");
  expect(node?.name).toBe("Accept terms");
  expect(app.enabled("id:invalid")).toBe(true);
});

test("5. field label names unlabeled controls; own labels and group items do not inherit it", async () => {
  const app = await fixture();
  expect(app.accessibility("id:field-named")?.name).toBe("Field controlled checkbox");
  expect(app.accessibility("id:own-label")?.name).toBe("Own box");
  expect(app.accessibility("id:own-accessible")?.name).toBe("Explicit box");
  expect(app.accessibility("id:group-named")?.name).toBe("Checkbox group field");
  expect(app.accessibility("id:group-named-ssh")?.name).toBe("SSH");
});

test("6. pressing a single-target field label toggles the checkbox", async () => {
  const app = await fixture();
  await app.press("id:field-label");
  await app.waitFor("text:field yes group 0 disabled 0");
});

test("7. field labels ignore disabled controls and groups", async () => {
  const app = await fixture();
  await app.press("id:disabled-field-label");
  await app.press("id:group-field-label");
  await app.wait(50);
  expect(app.shows("text:field no group 0 disabled 0")).toBe(true);
});

test("8. ref focuses the checkbox", async () => {
  const app = await fixture();
  await app.waitFor("text:ref set");
  await app.press("id:focus-ref");
  await app.keyboard.press("space");
  await app.waitFor("text:checked yes");
});
