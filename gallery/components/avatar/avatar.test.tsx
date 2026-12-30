import { expect, open, test } from "nsh/test";

test("1. shows initials without a picture and when it fails", async () => {
  const app = await open("./avatar.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:AL");
  await app.waitFor("text:LC");
});

test("2. is an image named after the person, and quiet beside their name", async () => {
  const app = await open("./avatar.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:AL");
  const tree = JSON.stringify(app.accessibility());
  expect(tree).toContain("Design team");
  expect(tree).not.toContain('"Mia Berg"');
});

test("3. a group counts the people it does not show", async () => {
  const app = await open("./avatar.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:+2");
  expect(app.shows("text:+38")).toBe(true);
  expect(app.shows("text:+0")).toBe(false);
  expect(JSON.stringify(app.accessibility())).toContain("38");
});

test("4. every avatar of a group has one size, and they overlap", async () => {
  const app = await open("./avatar.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:+2");
  const one = app.layout("id:one")?.width ?? 0;
  const group = app.layout("id:group");
  expect(one).toBeGreaterThan(0);
  expect(group?.height).toBe(one);
  expect(group?.width).toBeLessThan(one * 4);
});
