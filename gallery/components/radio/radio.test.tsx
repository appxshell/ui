import { expect, open, test } from "nsh/test";

test("1. reports radio role and updates selection on press", async () => {
  const app = await open("./radio.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:mode direct");
  expect(app.accessibility("id:modes-direct")?.role).toBe("radio");
  await app.press("id:modes-relay");
  await app.waitFor("text:mode relay");
  expect(app.enabled("id:modes-tor")).toBe(false);
});

test("2. card variant selects option on press", async () => {
  const app = await open("./radio.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:mode direct");
  await app.press("id:tiles-relay");
  await app.waitFor("text:mode relay");
});

test("3. invalid horizontal RadioGroup renders its radios side by side", async () => {
  const app = await open("./radio.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:mode direct");
  expect(app.accessibility("id:invalid-group-free")?.role).toBe("radio");
  const free = app.layout("id:invalid-group-free");
  const pro = app.layout("id:invalid-group-pro");
  expect(free && pro && pro.x > free.x).toBe(true);
});
