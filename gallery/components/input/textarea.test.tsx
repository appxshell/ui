// Textarea's acceptance items (spec.md, "Acceptance of Textarea"), in order.

import { expect, open, test } from "nsh/test";

async function fixture(platform: "ios" | "macos" = "macos") {
  const app = await open("./textarea.fixture.tsx", { platform });
  await app.waitFor("id:note");
  return app;
}

type App = Awaited<ReturnType<typeof fixture>>;

/** Body text's line height under Shell UI. */
const LINE = 20;
const height = (app: App, id: string) => app.layout(`id:${id}-container`)?.height ?? 0;

for (const platform of ["macos", "ios"] as const) {
  test(`1. ${platform}: with one row it is as high as an Input, and the row stands in the middle`, async () => {
    const app = await fixture(platform);
    const text = app.layout("id:note");
    const field = app.layout("id:note-container");
    expect(field?.height).toBe(height(app, "line"));
    expect(text?.height).toBe(LINE);
    expect((text?.y ?? 0) - (field?.y ?? 0)).toBe(((field?.height ?? 0) - LINE) / 2);
  });
}

test("2. it grows with its text up to maxRows and shrinks again", async () => {
  const app = await fixture();
  const one = height(app, "note");
  await app.type("id:note", "a\nb\nc");
  await app.waitUntil(() => height(app, "note") === one + 2 * LINE);
  // Typing goes on after the text there is.
  await app.type("id:note", "\nd\ne\nf\ng");
  await app.waitUntil(() => height(app, "note") === one + 4 * LINE);
  await app.press("id:clear");
  await app.waitUntil(() => height(app, "note") === one);
});

test("3. it is never lower than minRows, even where that is more than maxRows", async () => {
  const app = await fixture();
  const one = height(app, "note");
  expect(height(app, "tall")).toBe(one + 2 * LINE);
  expect(height(app, "taller")).toBe(one + 7 * LINE);
});

test("4. Return breaks the line instead of submitting", async () => {
  const app = await fixture();
  await app.type("id:note", "a");
  await app.press("text:Note");
  await app.keyboard.press("enter");
  await app.waitUntil(() => app.value("id:note")?.includes("\n") ?? false);
  expect(app.shows("text:submitted 0")).toBe(true);
});
