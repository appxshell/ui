import { expect, open, test } from "nsh/test";

test("1. renders label, description and replaces description with error", async () => {
  const app = await open("./field.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:Relay host");
  expect(app.shows("text:Optional self-hosted iroh relay")).toBe(true);
  expect(app.shows("text:Key is required")).toBe(true);
  expect(app.shows("text:Hidden when invalid")).toBe(false);
});

async function fixture() {
  const app = await open("./field.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:Relay host");
  return app;
}

test("2. FieldLabel names the control and focuses it when pressed", async () => {
  const app = await fixture();
  expect(app.accessibility("id:help-input")?.name).toBe("Relay host");
  await app.press("id:live-label");
  await app.keyboard.press("A");
  await app.waitFor("text:Shown to others");
});

test("3. FieldError without text shows nothing and gives the description its place back", async () => {
  const app = await fixture();
  expect(app.shows("id:live-error")).toBe(true);
  expect(app.shows("id:live-description")).toBe(false);
  await app.type("id:live-input", "Ada");
  await app.waitFor("id:live-description");
  expect(app.shows("id:live-error")).toBe(false);
});

test("4. in a row the texts stand before the switch, and pressing the name toggles it", async () => {
  const app = await fixture();
  const label = app.layout("id:setting-label");
  const control = app.layout("id:setting-switch");
  expect(label !== null && control !== null && label.x + label.width <= control.x).toBe(true);
  await app.press("id:setting-label");
  await app.waitUntil(() => app.accessibility("id:setting-switch")?.checked === "true");
});

test("5. SegmentedControl and ToggleGroup take the name and the disabled state", async () => {
  const app = await fixture();
  expect(app.accessibility("id:mode")?.name).toBe("Mode");
  expect(app.enabled("id:mode-week")).toBe(false);
  expect(app.accessibility("id:panels")?.name).toBe("Panels");
  expect(app.enabled("id:panels-log")).toBe(false);
});
