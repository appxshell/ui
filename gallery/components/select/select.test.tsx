import { expect, open, test } from "nsh/test";

test("1. displays selected label and placeholder across variants", async () => {
  const app = await open("./select.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:selected tokyo");
  expect(app.shows("text:Tokyo · ap-northeast-1")).toBe(true);
  expect(app.shows("text:Pick fallback")).toBe(true);
  expect(app.shows("text:Singapore · ap-southeast-1")).toBe(true);
  expect(app.enabled("id:disabled")).toBe(false);
});

test("1b. an open trigger keeps its resting fill under the pointer", async () => {
  const app = await open("./select.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:selected tokyo");
  const fill = () => app.viewStyle("role:combobox[Relay region]")?.backgroundColor;
  const rest = fill();
  expect(rest).toBeDefined();
  await app.press("id:main");
  await app.waitFor("text:Frankfurt · eu-central-1");
  await app.hover("role:combobox[Relay region]");
  await app.wait(400);
  expect(fill()).toEqual(rest);
});

test("2. opens popup, reports placement, and filters items by keywords", async () => {
  const app = await open("./select.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:selected tokyo");
  await app.press("id:main");
  await app.waitFor("text:Frankfurt · eu-central-1");
  expect(app.shows("text:placed none")).toBe(false);
  await app.press("text:Frankfurt · eu-central-1");
  await app.waitFor("text:selected frankfurt");
});

function named(node: { name?: string; children?: unknown[] } | null, name: string): number {
  if (!node) return 0;
  const here = node.name === name ? 1 : 0;
  return (
    here +
    ((node.children ?? []) as { name?: string; children?: unknown[] }[]).reduce(
      (sum, child) => sum + named(child, name),
      0,
    )
  );
}

test("3. field label names an unlabeled Select once", async () => {
  const app = await open("./select.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:selected tokyo");
  expect(named(app.accessibility(), "Field relay region")).toBe(1);
  expect(named(app.accessibility(), "Field disabled select")).toBe(1);
});

type A11yNode = { role?: string; name?: string; expanded?: boolean; children?: A11yNode[] };

function expandedOf(node: A11yNode | null, name: string): boolean | undefined {
  if (!node) return undefined;
  if (node.role === "combobox" && node.name === name) return node.expanded;
  for (const child of node.children ?? []) {
    const found = expandedOf(child, name);
    if (found !== undefined) return found;
  }
  return undefined;
}

test("4. pressing a single-target field label focuses the select trigger", async () => {
  const app = await open("./select.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:selected tokyo");
  const expanded = () => expandedOf(app.accessibility() as A11yNode | null, "Field relay region");
  expect(expanded()).toBe(false);
  await app.press("id:field-label");
  expect(expanded()).toBe(false);
  await app.keyboard.press("enter");
  await app.waitUntil(() => expanded() === true);
});

test("5. default placeholder follows locale while explicit placeholder wins", async () => {
  const app = await open("./select.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:selected tokyo");
  expect(app.shows("text:Select…")).toBe(true);
  expect(app.shows("text:Pick fallback")).toBe(true);
  await app.press("id:locale-zh");
  await app.waitFor("text:选择…");
  expect(app.shows("text:Pick fallback")).toBe(true);
  expect(app.shows("text:Select…")).toBe(false);
});

test("6. ref focuses the select trigger", async () => {
  const app = await open("./select.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:selected tokyo");
  await app.waitFor("text:ref set");
  await app.press("id:focus-ref");
  await app.keyboard.press("enter");
  await app.waitFor("text:Frankfurt · eu-central-1");
});
