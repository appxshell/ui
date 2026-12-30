// PasswordInput's acceptance items (spec.md, "Acceptance of PasswordInput"), in order.

import { expect, open, test } from "nsh/test";

async function fixture() {
  const app = await open("./password-input.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:password");
  return app;
}

test("1. the button is named by what it does next, and the label names the field", async () => {
  const app = await fixture();
  expect(app.accessibility("id:password")?.label).toBe("Password");
  expect(app.accessibility("id:password-reveal")?.label).toBe("Show password");
  await app.press("id:password-reveal");
  await app.waitUntil(() => app.accessibility("id:password-reveal")?.label === "Hide password");
});

test("2. showing it keeps the text and gives the focus to the field", async () => {
  const app = await fixture();
  await app.press("id:password-reveal");
  await app.keyboard.press("a");
  await app.waitUntil(() => app.value("id:password") === "hunter2a");
});

test("3. a disabled one cannot be shown, and a read-only one can", async () => {
  const app = await fixture();
  expect(app.enabled("id:locked-reveal")).toBe(false);
  expect(app.enabled("id:readonly-reveal")).toBe(true);
});

test("4. the eyes change places over time, and at once under Reduce Motion", async () => {
  const app = await fixture();
  expect(app.layout("id:password-eye")).toEqual(app.layout("id:password-eye-off"));
  expect(app.viewStyle("id:password-eye")?.opacity).toBe(1);
  expect(app.viewStyle("id:password-eye-off")?.opacity).toBe(0);
  await app.press("id:password-reveal");
  await app.waitUntil(() => app.viewStyle("id:password-eye-off")?.opacity === 1);
  expect(app.viewStyle("id:password-eye")?.opacity).toBe(0);

  const calm = await open("./password-input.fixture.tsx", { platform: "macos", reducedMotion: true });
  await calm.waitFor("id:password");
  await calm.press("id:password-reveal");
  await calm.waitUntil(() => calm.viewStyle("id:password-eye-off")?.opacity === 1);
  expect(calm.viewStyle("id:password-eye")?.opacity).toBe(0);
});
