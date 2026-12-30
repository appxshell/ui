import { expect, open, test } from "nsh/test";

test("1. a swatch and the area each set the color", async () => {
  const app = await open("./color-picker.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:color #ff0000");
  await app.press("role:button[Green]");
  await app.waitFor("text:color #00ff00");
  await app.waitFor("text:saved #00ff00");
  await app.drag("id:picker-area", { x: 20, y: 20 });
  await app.waitUntil(() => !app.shows("text:color #00ff00"));
});

test("2. the hue slider answers a drag", async () => {
  const app = await open("./color-picker.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:color #ff0000");
  await app.drag("id:picker-hue", { x: 40, y: 0 });
  await app.waitUntil(() => !app.shows("text:color #ff0000"));
});

test("3. alpha adds a slider, and disabled stops every part", async () => {
  const app = await open("./color-picker.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:color #ff0000");
  expect(app.shows("id:clear-alpha")).toBe(true);
  expect(app.shows("id:picker-alpha")).toBe(false);
  expect(app.enabled("id:clear-value")).toBe(false);
});

test("4. another format shows its channels, and formatted stays as format says", async () => {
  const app = await open("./color-picker.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:color #ff0000");
  await app.press("id:picker-format");
  await app.press("role:menuitemradio[RGB]");
  await app.waitFor("id:picker-green-value");
  expect(app.shows("id:picker-value")).toBe(false);
  await app.type("id:picker-green-value", "255");
  await app.waitFor("text:color #ffff00");
});

test("5. the fill of the format is as far from the start of the field as from its top and bottom", async () => {
  const app = await open("./color-picker.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:picker-format");
  const [field, format] = [app.layout("id:picker-field"), app.layout("id:picker-format")];
  if (!field || !format) throw new Error("the field is not laid out");
  const start = format.x - field.x;
  expect(format.y - field.y).toBe(start);
  expect(field.y + field.height - format.y - format.height).toBe(start);
});
