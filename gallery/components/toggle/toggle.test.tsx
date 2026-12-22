import { expect, open, test } from "nsh/test";

async function fixture() {
  const app = await open("./toggle.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:pressed no");
  return app;
}

test("1. reported as a button named by its label", async () => {
  const app = await fixture();
  const node = app.accessibility("id:main");
  expect(node?.role).toBe("button");
  expect(node?.name).toBe("Pin");
});

test("2. pressing flips pressed state", async () => {
  const app = await fixture();
  await app.press("id:main");
  await app.waitFor("text:pressed yes");
});

test("3. disabled toggle refuses presses", async () => {
  const app = await fixture();
  expect(app.enabled("id:disabled")).toBe(false);
});
