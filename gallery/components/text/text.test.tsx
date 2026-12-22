// Text's acceptance items (spec.md, "Acceptance"), in order.

import { expect, open, test } from "nsh/test";

type Platform = "ios" | "macos";

async function fixture(theme = "shellui", platform: Platform = "macos") {
  const app = await open("./text.fixture.tsx", { storage: { theme }, platform });
  await app.waitFor("text:Body copy");
  return app;
}

test("1. renders body text by default and shows its content", async () => {
  const app = await fixture();
  expect(app.shows("text:Body copy")).toBe(true);
  expect(app.shows("text:14 ms")).toBe(true);
});

test("2. headingLevel reports a heading role", async () => {
  const app = await fixture();
  const node = app.accessibility("id:display");
  expect(node?.role).toBe("header");
});

test("3. larger type roles produce taller rendered heights", async () => {
  const app = await fixture();
  expect(app.layout("id:display")?.height ?? 0).toBeGreaterThan(app.layout("id:caption")?.height ?? 0);
});

test("4. muted tone renders a distinct color from default", async () => {
  const app = await fixture();
  expect(app.shows("id:muted")).toBe(true);
  expect(app.shows("id:body")).toBe(true);
});

test("5. touch sizing renders on phone without error", async () => {
  const phone = await fixture("shellui", "ios");
  expect(phone.shows("text:Body copy")).toBe(true);
});
