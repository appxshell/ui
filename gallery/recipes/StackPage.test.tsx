// Stack page recipe: acceptance tests.

import { expect, open, test } from "nsh/test";

const note = async () => {
  const app = await open("./StackPage.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:note-plan");
  await app.press("id:note-plan");
  await app.waitFor("id:note-text");
  return app;
};

test("1. a page opens over the first and goes back to it", async () => {
  const app = await note();
  await app.press("id:page-back");
  await app.waitUntil(() => !app.shows("id:note-text"));
});

test("2. leaving with changes asks first", async () => {
  const app = await note();
  await app.type("id:note-text", " Then rest.");
  await app.press("id:page-back");
  await app.waitFor("text:Discard your changes?");
  expect(app.shows("id:note-text")).toBe(true);
  await app.press("text:Discard");
  await app.waitUntil(() => !app.shows("id:note-text"));
});

test("3. saved changes leave without a question", async () => {
  const app = await note();
  await app.type("id:note-text", " Then rest.");
  await app.press("id:note-save");
  await app.press("id:page-back");
  await app.waitUntil(() => !app.shows("id:note-text"));
  expect(app.shows("text:Discard your changes?")).toBe(false);
});
