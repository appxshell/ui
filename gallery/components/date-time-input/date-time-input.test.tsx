import { expect, open, test } from "nsh/test";

const openFixture = (hourCycle: "h12" | "h23" = "h12", locale = "en-US") =>
  open("./date-time-input.fixture.tsx", {
    platform: "macos",
    locale,
    localeSettings: { hourCycle },
  });

test("1. renders segmented time field and disabled state", async () => {
  const app = await openFixture();
  await app.waitFor("text:time 14:30");
  expect(app.shows("id:main-container")).toBe(true);
  expect(app.enabled("id:disabled")).toBe(false);
});

type AxNode = { name: string; label?: string; role?: string; expanded?: boolean; children: AxNode[] };
const named = (node: AxNode, name: string): number =>
  (node.name === name ? 1 : 0) + node.children.reduce((sum, child) => sum + named(child, name), 0);

function expandedOf(node: AxNode | null, name: string): boolean | undefined {
  if (!node) return undefined;
  if (node.role === "combobox" && node.name === name) return node.expanded;
  for (const child of node.children ?? []) {
    const found = expandedOf(child, name);
    if (found !== undefined) return found;
  }
  return undefined;
}

test("2. field label names an unlabeled DateTimeInput", async () => {
  const app = await openFixture();
  await app.waitFor("text:time 14:30");
  const tree = app.accessibility() as unknown as AxNode;
  expect(named(tree, "Field scheduled window")).toBe(1);
  expect(named(tree, "Field disabled window")).toBe(1);
  expect(named(tree, "Field picked date")).toBe(1);
});

test("3. date field displays locale date, emits a picked day, and blocked when disabled", async () => {
  const app = await openFixture();
  await app.waitFor("text:time 14:30");
  expect(app.shows("text:12/24/26")).toBe(true);
  await app.press("id:date");
  await app.waitUntil(() => app.shows("role:button[2026-12-20]"));
  await app.press("role:button[2026-12-20]");
  await app.waitFor("text:date 2026-12-20");
  expect(app.shows("text:12/20/26")).toBe(true);
  await app.waitUntil(() => !app.shows("role:button[2026-12-20]"));
  await app.press("id:date-disabled").catch(() => {});
  expect(expandedOf(app.accessibility() as unknown as AxNode, "Disabled date")).toBe(false);
  expect(app.shows("role:button[2026-12-20]")).toBe(false);
});

test("4. uncontrolled date emits and updates its trigger", async () => {
  const app = await openFixture();
  await app.waitFor("text:time 14:30");
  await app.press("id:date-uncontrolled");
  await app.waitUntil(() => app.shows("role:button[2026-12-21]"));
  await app.press("role:button[2026-12-21]");
  await app.waitFor("text:uncontrolled 2026-12-21");
  expect(app.shows("text:12/21/26")).toBe(true);
});

test("5. dateTime keeps its time half and emits both halves", async () => {
  const app = await openFixture();
  await app.waitFor("text:time 14:30");
  expect(app.shows("text:12/24/26, 02:30 PM")).toBe(true);
  await app.press("id:dateTime");
  await app.waitUntil(() => app.shows("role:button[2026-12-15]"));
  await app.press("role:button[2026-12-15]");
  await app.waitFor("text:datetime 2026-12-15T14:30");
  expect(app.shows("text:12/15/26, 02:30 PM")).toBe(true);
});

test("6. min and max disable days and never emit out-of-range values", async () => {
  const app = await openFixture("h23");
  await app.waitFor("text:time 14:30");
  await app.press("id:date-bounded");
  await app.waitUntil(() => !app.enabled("role:button[2026-12-21]"));
  expect(app.enabled("role:button[2026-12-09]")).toBe(false);
  expect(app.enabled("role:button[2026-12-10]")).toBe(true);
  expect(app.enabled("role:button[2026-12-20]")).toBe(true);
  await app.press("role:button[2026-12-16]");
  await app.waitFor("text:bounded 2026-12-16");
  await app.waitUntil(() => !app.shows("role:button[2026-12-16]"));
  await app.press("id:dateTime-bounded");
  await app.waitUntil(() => app.enabled("role:button[2026-12-24]"));
  expect(app.enabled("role:button[2026-12-23]")).toBe(false);
  await app.press("role:button[2026-12-24]");
  await app.waitFor("text:boundedTime 2026-12-24T09:30");
  expect(app.shows("text:12/24/26, 09:30")).toBe(true);
  await app.press("text:30 >> nth=3");
  await app.keyboard.press("left");
  await app.keyboard.press("1");
  await app.keyboard.press("8");
  await app.waitFor("text:boundedTime 2026-12-24T17:00");
  expect(app.shows("text:12/24/26, 17:00")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Time"));
  await app.press("id:dateTime-maxday");
  await app.waitUntil(() => app.enabled("role:button[2026-12-24]"));
  await app.press("role:button[2026-12-24]");
  await app.waitFor("text:maxDayTime 2026-12-24T09:00");
  expect(app.shows("text:12/24/26, 09:00")).toBe(true);
});

test("7. the language changes the words and the weekday names, not the date format of the system", async () => {
  const app = await openFixture();
  await app.waitFor("text:time 14:30");
  expect(app.shows("text:Choose date…")).toBe(true);
  await app.press("id:locale-zh");
  await app.waitFor("text:选择日期…");
  expect(app.shows("text:12/24/26")).toBe(true);
  await app.press("id:date");
  await app.waitUntil(() => app.shows("role:button[2026-12-24]"));
  expect(app.shows("text:周日")).toBe(true);
  expect(app.shows("text:周四")).toBe(true);
  expect(app.shows("text:周六")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("role:button[2026-12-24]"));
  await app.press("id:locale-gb");
  await app.waitFor("text:Choose date…");
  expect(app.shows("text:12/24/26")).toBe(true);
});

test("8. external mode and value changes update the display", async () => {
  const app = await openFixture();
  await app.waitFor("text:time 14:30");
  expect(app.shows("text:12/24/26, 02:30 PM")).toBe(true);
  await app.press("id:switch-mode");
  await app.waitFor("text:12/25/26, 10:45 AM");
  expect(app.shows("text:12/25/26, 10:45 AM")).toBe(true);
  await app.press("id:change-date");
  await app.waitFor("text:date 2026-12-25");
  expect(app.shows("text:12/25/26")).toBe(true);
});

test("9. pressing a date field label focuses its trigger", async () => {
  const app = await openFixture();
  await app.waitFor("text:time 14:30");
  const expanded = () => expandedOf(app.accessibility() as unknown as AxNode, "Field picked date");
  expect(expanded()).toBe(false);
  await app.press("id:field-date-label");
  expect(expanded()).toBe(false);
  await app.wait(50);
  await app.keyboard.press("enter");
  await app.waitUntil(() => expanded() === true);
});

test("11. dateTime display follows a 24-hour clock", async () => {
  const app = await openFixture("h23");
  await app.waitFor("text:12/24/26, 14:30");
  expect(app.shows("text:12/24/26, 02:30 PM")).toBe(false);
});

test("12. the date trigger has the edge of a select, and time entry that of a text field", async () => {
  const app = await openFixture();
  await app.press("id:winui-default");
  await app.wait(300);
  const edge = (query: string) => app.viewStyle(query)?.borderColors?.[2];
  expect(edge("id:date-empty")).toBeDefined();
  expect(edge("id:date-empty")).toEqual(edge("role:combobox[Plain select]"));
  expect(edge("id:date-empty")).not.toEqual(edge("id:main-container"));
});

test("13. a date is written as the system writes a short one, whatever language the app is in", async () => {
  const [german, chinese] = await Promise.all([openFixture("h23", "de-DE"), openFixture("h23", "zh-CN")]);
  // The fixture is in English on both.
  await Promise.all([german.waitFor("text:24.12.26"), chinese.waitFor("text:2026/12/24")]);
  expect(german.shows("text:24.12.26, 14:30")).toBe(true);
  expect(chinese.shows("text:2026/12/24, 14:30")).toBe(true);
});
