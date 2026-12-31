import { expect, open, test } from "nsh/test";

test("1. reported as a slider with formatted readout and disabled state", async () => {
  const app = await open("./slider.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:64%");
  expect(app.shows("id:main")).toBe(true);
  expect(app.shows("text:64%")).toBe(true);
  expect(app.enabled("id:disabled")).toBe(false);
});

type AxNode = { name: string; label?: string; role: string; children: AxNode[] };
const named = (node: AxNode, name: string): number =>
  (node.name === name ? 1 : 0) + node.children.reduce((sum, child) => sum + named(child, name), 0);

test("2. field label names an unlabeled slider and registers no press action", async () => {
  const app = await open("./slider.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:gain 64");
  const tree = app.accessibility() as unknown as AxNode;
  expect(named(tree, "Field output gain")).toBe(1);
  expect(named(tree, "Disabled gain field")).toBe(1);
  await app.press("id:field-label");
  await app.press("id:disabled-field-label");
  await app.wait(50);
  expect(app.shows("text:gain 64")).toBe(true);
});

test("3. ref focuses the slider thumb", async () => {
  const app = await open("./slider.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:ref set");
  await app.press("id:focus-ref");
  await app.keyboard.press("right");
  await app.waitUntil(() => app.shows("text:gain 65"));
});

test("4. a step keeps the fraction of a large value", async () => {
  const app = await open("./slider.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:time 1700000000.25");
  await app.press("id:focus-time");
  await app.keyboard.press("right");
  await app.waitFor("text:time 1700000001.25");
});

test("5. each thumb of a range has its own name", async () => {
  const app = await open("./slider.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:gain 64");
  const tree = app.accessibility() as unknown as AxNode;
  expect(named(tree, "Minimum price")).toBe(1);
  expect(named(tree, "Maximum price")).toBe(1);
});

test("6. on Android a finger has 48 points of height to land on", async () => {
  const app = await open("./slider.fixture.tsx", { platform: "android" });
  await app.waitFor("text:gain 64");
  expect(app.layout("id:main")?.height).toBe(48);
});

test("7. a split track leaves the same gap on both sides of the thumb, and runs from edge to edge", async () => {
  const app = await open("./slider.fixture.tsx", { platform: "macos", storage: { theme: "material" } });
  await app.waitFor("text:gain 64");
  const box = (id: string) => {
    const layout = app.layout(`id:${id}`);
    if (!layout) throw new Error(`no layout for ${id}`);
    return { start: layout.x, end: layout.x + layout.width, height: layout.height };
  };
  const [slider, chosen, rest] = [box("main"), box("main-chosen"), box("main-rest")];
  expect(chosen.height).toBe(8);
  expect(chosen.start).toBeCloseTo(slider.start, 1);
  expect(rest.end).toBeCloseTo(slider.end, 1);
  // The thumb is 4 wide, with 6 free on either side.
  expect(rest.start - chosen.end).toBeCloseTo(16, 1);
  const thumb = slider.start + 2 + (slider.end - slider.start - 4) * 0.64;
  // Layout is on whole pixels.
  expect(Math.abs((chosen.end + rest.start) / 2 - thumb)).toBeLessThan(1);
  const range = box("range");
  const between = box("range-chosen");
  expect(between.start - range.start).toBeCloseTo(range.end - between.end, 1);
});
