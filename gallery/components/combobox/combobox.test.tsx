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

test("5. the rows are apart, and a chip is as far from the start of the field as from its top", async () => {
  const app = await open("./combobox.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:tags tokyo");
  const field = app.layout("id:several")!;
  // The button that removes it is 20 points high, in the middle of a chip 24 high.
  const remove = app.layout("role:button[Remove Tokyo]")!;
  expect(field.height).toBe(32);
  expect(remove.y - field.y).toBe(6);
  expect(app.layout("text:Tokyo")!.x - field.x).toBe(15);
  await app.press("id:one-input");
  await app.waitFor("text:Singapore");
  const [first, second] = ["Singapore", "Frankfurt"].map((name) => app.layout(`role:option[${name}]`)!);
  expect(second!.y - first!.y - first!.height).toBe(2);
});

test("6. removing a chip while typing leaves the focus, and the look of the field, as they were", async () => {
  const app = await open("./combobox.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:tags tokyo");
  const edge = () => app.viewStyle("id:several")?.borderColors?.[0];
  const rest = edge();
  await app.press("id:several-input");
  await app.waitFor("text:Singapore");
  await app.press("text:Singapore");
  await app.waitFor("text:tags tokyo,singapore");
  const focused = edge();
  expect(focused).not.toBe(rest);
  await app.press("role:button[Remove Tokyo]");
  await app.waitFor("text:tags singapore");
  expect(edge()).toBe(focused);
});
