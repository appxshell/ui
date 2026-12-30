import { expect, open, test } from "nsh/test";

test("1. typing finds an option, by its keywords too, and Return takes it", async () => {
  const app = await open("./combobox.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:region none");
  await app.type("id:one-input", "germany");
  await app.waitFor("text:Frankfurt");
  expect(app.shows("text:Singapore")).toBe(false);
  await app.keyboard.press("enter");
  await app.waitFor("text:region frankfurt");
  await app.press("role:button[Clear selection]");
  await app.waitFor("text:region none");
});

test("2. says when nothing matches", async () => {
  const app = await open("./combobox.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:region none");
  await app.type("id:one-input", "zzz");
  await app.waitFor("text:No matches");
});

test("3. several values are chips, each with a button that removes it", async () => {
  const app = await open("./combobox.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:tags tokyo");
  await app.press("id:several-input");
  await app.waitFor("text:Singapore");
  await app.press("text:Singapore");
  await app.waitFor("text:tags tokyo,singapore");
  await app.keyboard.press("escape");
  await app.press("role:button[Remove Tokyo]");
  await app.waitFor("text:tags singapore");
});

test("4. takes its name from the field and can be disabled", async () => {
  const app = await open("./combobox.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:region none");
  expect(JSON.stringify(app.accessibility())).toContain('"Regions"');
  expect(app.enabled("role:combobox[Off]")).toBe(false);
});
