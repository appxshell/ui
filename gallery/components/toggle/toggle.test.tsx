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

test("4. ref focuses the toggle", async () => {
  const app = await fixture();
  await app.waitFor("text:ref set base 0 blocked 0");
  await app.press("id:focus-ref");
  await app.keyboard.press("enter");
  await app.waitFor("text:pressed yes");
});

test("5. base press hook passes through and disabled keeps blocking", async () => {
  const app = await fixture();
  await app.waitFor("text:ref set base 0 blocked 0");
  await app.press("id:main");
  await app.waitFor("text:pressed yes");
  await app.waitFor("text:ref set base 1 blocked 0");
  await expect(app.press("id:disabled")).rejects.toThrow();
  await app.wait(50);
  expect(app.shows("text:ref set base 1 blocked 0")).toBe(true);
});

test("6. under Shell UI it has a shadow only while it is off", async () => {
  const app = await fixture();
  expect(app.viewStyle("id:main")?.boxShadow ?? []).not.toEqual([]);
  await app.press("id:main");
  await app.waitFor("text:pressed yes");
  await app.wait(400);
  expect(app.viewStyle("id:main")?.boxShadow ?? []).toEqual([]);
});
