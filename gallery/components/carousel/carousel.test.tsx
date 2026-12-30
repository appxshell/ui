import { expect, open, test } from "nsh/test";

test("1. the buttons move by one slide and stop at the ends", async () => {
  const app = await open("./carousel.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:index 0");
  expect(app.enabled("id:photos-previous")).toBe(false);
  await app.press("id:photos-next");
  await app.waitFor("text:index 1");
  await app.press("id:photos-next");
  await app.waitFor("text:index 2");
  expect(app.enabled("id:photos-next")).toBe(false);
});

test("2. a dot goes to its slide", async () => {
  const app = await open("./carousel.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:index 0");
  await app.press("id:photos-dot-3");
  await app.waitFor("text:index 2");
});

test("3. a loop has no ends, and one slide has no controls", async () => {
  const app = await open("./carousel.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:index 0");
  expect(app.enabled("id:loop-previous")).toBe(true);
  expect(app.shows("id:single-next")).toBe(false);
});

test("4. slides are named with their place", async () => {
  const app = await open("./carousel.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:index 0");
  const tree = JSON.stringify(app.accessibility());
  expect(tree).toContain("Front");
  expect(tree).toContain("Photos");
});
