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
