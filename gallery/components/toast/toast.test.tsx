// Toast acceptance tests.

import { expect, open, test } from "nsh/test";

test("1. pushing a toast shows title, description and runs its action callback", async () => {
  const app = await open("./toast.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:push-success");
  await app.press("id:push-success");
  await app.waitFor("text:Session saved");
  expect(app.shows("text:Synced across 3 devices")).toBe(true);
  await app.press("text:Undo");
  await app.waitFor("text:undone");
  await app.press("id:clear-all");
});

test("2. error toast renders destructive feedback and dismissAll clears it", async () => {
  const app = await open("./toast.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:push-error");
  await app.press("id:push-error");
  await app.waitFor("text:Handshake failed");
  expect(app.shows("text:Peer key rejected")).toBe(true);
  await app.press("id:clear-all");
});

test("3. hovered toast pauses, and dismissing the last toast releases the pause", async () => {
  const app = await open("./toast.fixture.tsx", { platform: "macos", clock: {} });
  await app.waitFor("id:push-timed");
  await app.press("id:push-timed");
  await app.waitFor("text:Timed toast");
  await app.hover("text:Timed toast");
  await app.clock!.runFor(1500);
  expect(app.shows("text:Timed toast")).toBe(true);
  await app.press("label:Dismiss");
  await app.waitUntil(() => !app.shows("text:Timed toast"));

  await app.press("id:push-timed");
  await app.waitFor("text:Timed toast");
  await app.hover("id:push-timed");
  await app.clock!.runFor(2000);
  await app.waitUntil(() => !app.shows("text:Timed toast"));
});

test("4. a toast is swiped away toward its own edge", async () => {
  const app = await open("./toast.fixture.tsx", { platform: "macos" });
  await app.waitFor("id:push-error");
  await app.press("id:push-error");
  await app.waitFor("text:Handshake failed");
  await app.drag("text:Handshake failed", { x: 160, y: 0 });
  await app.waitUntil(() => !app.shows("text:Handshake failed"));

  await app.press("id:move-left");
  await app.press("id:push-error");
  await app.waitFor("text:Handshake failed");
  await app.drag("text:Handshake failed", { x: -160, y: 0 });
  await app.waitUntil(() => !app.shows("text:Handshake failed"));
});
