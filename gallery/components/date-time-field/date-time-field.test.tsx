import { expect, open, test } from "nsh/test";

test("1. renders segmented time field and disabled state", async () => {
  const app = await open("./date-time-field.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:time 14:30");
  expect(app.shows("id:main-container")).toBe(true);
  expect(app.enabled("id:disabled")).toBe(false);
});

type AxNode = { name: string; label?: string; role: string; children: AxNode[] };
const named = (node: AxNode, name: string): number =>
  (node.name === name ? 1 : 0) + node.children.reduce((sum, child) => sum + named(child, name), 0);

test("2. field label names an unlabeled DateTimeField", async () => {
  const app = await open("./date-time-field.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:time 14:30");
  const tree = app.accessibility() as unknown as AxNode;
  expect(named(tree, "Field scheduled window")).toBe(1);
  expect(named(tree, "Field disabled window")).toBe(1);
});
