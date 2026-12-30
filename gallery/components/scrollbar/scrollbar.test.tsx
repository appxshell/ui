// The bars of scroll views, as the theme's `scrollbar` asks: acceptance tests.

import { expect, type LayoutTreeNode, open, test } from "nsh/test";

type Platform = "windows" | "web" | "macos" | "ios";

/** Whether the scroll view has a bar of ui's own: a narrow track as high as the view, at its end. */
async function hasThinBar(platform: Platform, theme = "shellui", contrast = "normal"): Promise<boolean> {
  const app = await open("./scrollbar.fixture.tsx", {
    platform,
    width: 400,
    height: 300,
    storage: { theme, contrast },
  });
  await app.waitFor("id:content");
  await app.scroll("id:scroll", 100);
  await app.wait(100);
  const isTrack = ({ frame, children }: LayoutTreeNode): boolean =>
    (frame.width === 12 && frame.height === 300 && frame.x === 388) || children.some(isTrack);
  return app.layoutTree().some(isTrack);
}

test("1. Shell UI has thin bars on Windows and the Web", async () => {
  expect(await hasThinBar("windows")).toBe(true);
  expect(await hasThinBar("web")).toBe(true);
});

test("2. macOS, phones and high contrast keep the system's", async () => {
  expect(await hasThinBar("macos")).toBe(false);
  expect(await hasThinBar("ios")).toBe(false);
  expect(await hasThinBar("windows", "shellui", "high")).toBe(false);
});

for (const theme of ["apple", "winui", "material"]) {
  test("3. the platform themes keep the system's: " + theme, async () => {
    expect(await hasThinBar("windows", theme)).toBe(false);
  });
}
