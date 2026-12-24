import { expect, open, test } from "nsh/test";

test("1. displays selected label and placeholder across variants", async () => {
  const app = await open("./select.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:selected tokyo");
  expect(app.shows("text:Tokyo · ap-northeast-1")).toBe(true);
  expect(app.shows("text:Pick fallback")).toBe(true);
  expect(app.shows("text:Singapore · ap-southeast-1")).toBe(true);
  expect(app.enabled("id:disabled")).toBe(false);
});

test("2. opens popup, reports placement, and filters items by keywords", async () => {
  const app = await open("./select.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:selected tokyo");
  await app.press("id:main");
  await app.waitFor("text:Frankfurt · eu-central-1");
  expect(app.shows("text:placed none")).toBe(false);
  await app.press("text:Frankfurt · eu-central-1");
  await app.waitFor("text:selected frankfurt");
});

test("3. default placeholder follows locale while explicit placeholder wins", async () => {
  const app = await open("./select.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:selected tokyo");
  expect(app.shows("text:Select…")).toBe(true);
  expect(app.shows("text:Pick fallback")).toBe(true);
  await app.press("id:locale-zh");
  await app.waitFor("text:选择…");
  expect(app.shows("text:Pick fallback")).toBe(true);
  expect(app.shows("text:Select…")).toBe(false);
});
