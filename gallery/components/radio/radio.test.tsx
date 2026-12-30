import { expect, open, test } from "nsh/test";

test("1. reports radio role and updates selection on press", async () => {
  const app = await open("./radio.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:mode direct");
  expect(app.accessibility("id:modes-direct")?.role).toBe("radio");
  await app.press("id:modes-relay");
  await app.waitFor("text:mode relay");
  expect(app.enabled("id:modes-tor")).toBe(false);
});

test("2. card variant selects option on press", async () => {
  const app = await open("./radio.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:mode direct");
  await app.press("id:tiles-relay");
  await app.waitFor("text:mode relay");
});

test("2b. a chosen card is raised and drops its line", async () => {
  const app = await open("./radio.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:mode direct");
  const [chosen, other] = ["id:tiles-direct", "id:tiles-relay"].map((id) => app.viewStyle(id));
  expect(chosen?.backgroundColor).not.toBe(other?.backgroundColor);
  // The bottom edge is see-through, and the top one is the light.
  expect(chosen?.borderColors?.[2]).not.toBe(other?.borderColors?.[2]);
  expect(chosen?.borderColors?.[0]).not.toBe(chosen?.borderColors?.[2]);
});

test("3. invalid horizontal RadioGroup renders its radios side by side", async () => {
  const app = await open("./radio.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:mode direct");
  expect(app.accessibility("id:invalid-group-free")?.role).toBe("radio");
  const free = app.layout("id:invalid-group-free");
  const pro = app.layout("id:invalid-group-pro");
  expect(free && pro && pro.x > free.x).toBe(true);
});

test("4. field label names the RadioGroup; a Radio keeps its own label", async () => {
  const app = await open("./radio.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:mode direct");
  expect(app.accessibility("id:field-group")?.name).toBe("Field transport mode");
  expect(app.accessibility("id:standalone")?.name).toBe("Standalone option");
});

test("5. pressing a standalone Radio reports onChange", async () => {
  const app = await open("./radio.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:mode direct");
  await app.press("id:standalone");
  await app.waitFor("text:group free standalone yes");
});

test("6. RadioGroup and Radio labels register no press action", async () => {
  const app = await open("./radio.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:mode direct");
  await app.press("id:field-field-label");
  await app.press("id:standalone-field-label");
  await app.wait(50);
  expect(app.shows("text:group free standalone no")).toBe(true);
});

test("7. ref focuses the standalone radio", async () => {
  const app = await open("./radio.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:ref set");
  await app.press("id:focus-ref");
  await app.keyboard.press("space");
  await app.waitFor("text:group free standalone yes");
});
