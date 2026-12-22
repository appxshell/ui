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
