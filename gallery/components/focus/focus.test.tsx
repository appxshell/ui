// Keyboard focus across the controls: every one is reached, in reading order, and shows it.

import { type App, open, test } from "nsh/test";

const STOPS = [
  "button-primary",
  "button-secondary",
  "button-ghost",
  "button-destructive",
  "button-glass",
  "icon-button",
  "toggle",
  "toggle-on",
  "toggle-ghost",
  "toggle-group",
  "segmented",
  "link",
  "checkbox",
  "checkbox-on",
  "switch",
  "radio",
  "slider",
  "input",
  "select",
  "list-row",
  "tree",
  "end",
];

async function fixture(theme = "shellui") {
  const app = await open("./focus.fixture.tsx", {
    platform: "macos",
    width: 900,
    height: 520,
    storage: { theme },
  });
  await app.waitFor("id:at");
  return app;
}

/** Presses `key` once for each of `steps`, waiting for what it should bring before the next. */
async function pressThrough(app: App, key: string, steps: readonly string[], arrived: (step: string) => boolean) {
  for (const step of steps) {
    // oxlint-disable-next-line no-await-in-loop -- one key after another, as a person does
    await app.keyboard.press(key);
    // oxlint-disable-next-line no-await-in-loop -- one key after another, as a person does
    await app.waitUntil(() => arrived(step));
  }
}

test("1. Tab stops once at every control, in reading order, and Shift+Tab goes back the same way", async () => {
  const app = await fixture();
  const at = () => app.texts("id:at")[0] ?? "";
  const isAt = (stop: string) => at() === stop;
  await pressThrough(app, "tab", STOPS, isAt);
  await pressThrough(app, "shift+tab", STOPS.slice(0, -1).toReversed(), isAt);
});

// An outline is no part of `viewStyle`, so of the forms of focus only the double frame can be read here. That the others
// are outlines, which no surface hides, is a rule of the gate.
test("2. winui: the double frame shows on raised, glass and plain controls and goes with the focus", async () => {
  const app = await fixture("winui");
  const frame = (id: string) => JSON.stringify(app.viewStyle("id:" + id)?.boxShadow ?? null);
  const framed = STOPS.slice(0, 9);
  const rest = new Map(framed.map((id) => [id, frame(id)]));
  await pressThrough(app, "tab", framed, (id) => frame(id) !== rest.get(id));
  await app.keyboard.press("tab");
  await app.waitUntil(() => framed.every((id) => frame(id) === rest.get(id)));
});
