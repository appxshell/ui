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

test("5. the slides and the view they move in keep round corners during a swipe", async () => {
  const app = await open("./carousel.fixture.tsx", { platform: "ios" });
  await app.waitFor("text:index 0");
  await app.dragAndHold("id:photos-content", { x: -240 });
  const view = app.viewStyle("id:photos-content")?.cornerRadii;
  expect(view?.every((radius) => radius > 0)).toBe(true);
  for (const slide of ["id:photos-content >> label:1 of 3: Front", "id:photos-content >> label:2 of 3: Side"])
    expect(app.viewStyle(slide)?.cornerRadii).toEqual(view);
  // Both are in view, part of each.
  const box = app.layout("id:photos-content");
  const next = app.layout("id:photos-content >> label:2 of 3: Side");
  expect(next?.x ?? 0).toBeGreaterThan(box?.x ?? 0);
  expect(next?.x ?? 0).toBeLessThan((box?.x ?? 0) + (box?.width ?? 0));
  await app.drop();
  await app.waitFor("text:index 1");
});
