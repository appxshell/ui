// ScrollEdge's acceptance items (spec.md, "Acceptance"), in order.

import { expect, type LayoutTreeNode, open, test } from "nsh/test";

const FIXTURE = "./scroll-edge.fixture.tsx";

test("1. the top edge shows once content has passed it, and the bottom one until the end is reached", async () => {
  const app = await open(FIXTURE, { platform: "macos" });
  await app.waitFor("text:Title");
  const opacity = (edge: string) => app.viewStyle(`id:${edge}-shade`)?.opacity;
  expect([opacity("top"), opacity("bottom")]).toEqual([0, 1]);
  await app.scroll("id:scroll", 100);
  await app.waitUntil(() => opacity("top") === 1);
  expect(opacity("bottom")).toBe(1);
  await app.scroll("id:scroll", 2000);
  await app.waitUntil(() => opacity("bottom") === 0);
  expect(opacity("top")).toBe(1);
});

test("2. content under an edge without controls takes presses", async () => {
  const app = await open(FIXTURE, { platform: "macos" });
  await app.waitFor("text:Under 0");
  await app.press("id:under");
  await app.waitFor("text:Under 1");
});

const find = (nodes: readonly LayoutTreeNode[], testID: string): LayoutTreeNode | undefined => {
  for (const node of nodes) {
    const found = node.testID === testID ? node : find(node.children, testID);
    if (found) return found;
  }
  return undefined;
};

for (const [theme, contrast, layers] of [
  ["shellui", "normal", 4],
  ["winui", "normal", 1],
  ["shellui", "high", 1],
] as const) {
  test(`3. ${theme} in ${contrast} contrast draws ${layers === 1 ? "one fade" : "three bands of blur and a veil"}`, async () => {
    const app = await open(FIXTURE, { platform: "macos", storage: { theme, contrast } });
    await app.waitFor("text:Title");
    await app.waitUntil(() => find(app.layoutTree(), "top-shade")?.children.length === layers);
  });
}
