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

test("6. an error is announced as it appears where the platform does not read it by itself", async () => {
  const said = async (platform: "ios" | "android" | "windows" | "macos" | "web") => {
    const messages: string[] = [];
    const app = await open("./field.fixture.tsx", {
      platform,
      modules: { nsh: { announce: (message: string) => void messages.push(message) } },
    });
    await app.waitFor("id:live-error");
    expect(app.accessibility("id:live-error")?.role).toBe("alert");
    await app.type("id:live-input", "Ada");
    await app.waitFor("id:live-description");
    messages.length = 0;
    await app.clear("id:live-input");
    await app.waitFor("id:live-error");
    // Still the same error: it is not read again.
    await app.type("id:live-input", " ");
    await app.type("id:live-input", "  ");
    return messages;
  };
  const once = ["Enter a name"];
  expect(await Promise.all([said("ios"), said("android"), said("windows")])).toEqual([once, once, once]);
  expect(await Promise.all([said("macos"), said("web")])).toEqual([[], []]);
});

test("7. a responsive field follows the width of the window it is in", async () => {
  const app = await open("./windows.fixture.tsx", { platform: "macos", width: 900, height: 600 });
  await app.waitFor("id:wide-label");
  await app.waitFor("id:narrow-label");
  expect(app.window("narrow").state()?.contentBounds.size.width).toBe(400);
  const top = (id: string) => app.layout(`id:${id}`)!;
  expect(top("wide-label").x + top("wide-label").width).toBeLessThanOrEqual(top("wide-input").x);
  expect(top("narrow-label").y + top("narrow-label").height).toBeLessThanOrEqual(top("narrow-input").y);
});
