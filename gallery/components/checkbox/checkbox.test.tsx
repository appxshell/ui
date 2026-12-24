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
