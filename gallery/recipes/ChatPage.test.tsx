// Acceptance tests of the conversation recipe: a real window, its real rendering thread and real input.

import { expect, open, test } from "nsh/test";

const FIXTURE = "./ChatPage.fixture.tsx";

/** The conversation, open at its newest message, with some of message 38 selected by the mouse. */
async function selected() {
  const app = await open(FIXTURE, { platform: "macos", width: 480, height: 500 });
  await app.waitFor("id:message-39");
  await app.drag("text:Message 38", { x: 60, y: 0 });
  await app.waitFor("id:chat-quote");
  return app;
}

test("1. it opens at the newest message, and what is sent joins the end and empties the box", async () => {
  const app = await open(FIXTURE, { platform: "macos", width: 480, height: 500 });
  await app.waitFor("id:message-39");
  expect(app.shows("id:message-0")).toBe(false);
  await app.type("id:chat-box", "Hello there");
  await app.press("id:chat-send");
  await app.waitFor("id:message-40");
  expect(app.value("id:chat-box")).toBe("");
});

test("2. quoting a selection puts it in the box, ends the selection and hands the box the keyboard", async () => {
  const app = await selected();
  await app.press("id:chat-quote");
  await app.waitUntil(() => !app.shows("id:chat-quote"));
  expect(app.value("id:chat-box")).toMatch(/^> .*\n$/);
  await app.keyboard.press("shift+y");
  await app.waitUntil(() => app.value("id:chat-box")?.endsWith("Y") === true);
  expect(app.value("id:chat-box")).toMatch(/^> .*\nY$/);
});

test("3. copying a selection puts its text on the clipboard and ends the selection", async () => {
  const app = await selected();
  await app.press("id:chat-copy");
  await app.waitUntil(() => !app.shows("id:chat-copy"));
  const copied = app.clipboard() ?? "";
  expect(copied.length).toBeGreaterThan(0);
  expect("Message 38").toContain(copied);
  expect(app.value("id:chat-box")).toBe("");
});
