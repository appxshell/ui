// AlertDialog acceptance tests.

import { expect, open, type OpenOptions, test } from "nsh/test";

const start = async (options: OpenOptions = {}) => {
  const app = await open("./alert-dialog.fixture.tsx", { platform: "macos", width: 800, height: 600, ...options });
  await app.waitFor("id:ask-revoke");
  return app;
};

test("1. it asks with two buttons, starts on Cancel and has no close button", async () => {
  const app = await start();
  await app.press("id:ask-revoke");
  await app.waitFor("text:Revoke this host key?");
  expect(app.shows("text:Hosts that trust it will ask again.")).toBe(true);
  expect(app.shows("id:revoke-close")).toBe(false);
  await app.keyboard.press("Enter");
  await app.waitFor("text:answer cancel");
});

test("2. Escape cancels, a press outside does nothing, and the action's button confirms", async () => {
  const app = await start();
  await app.press("id:ask-revoke");
  await app.waitFor("id:revoke-confirm");
  await app.keyboard.press("Escape");
  await app.waitFor("text:answer cancel");
  await app.waitUntil(() => !app.shows("id:revoke-confirm"));
  await app.press("id:ask-revoke");
  await app.waitFor("id:revoke-confirm");
  await app.press("id:revoke-backdrop", { position: { x: 20, y: 20 } });
  await app.wait(300);
  expect(app.shows("id:revoke-confirm")).toBe(true);
  await app.press("id:revoke-confirm");
  await app.waitFor("text:answer confirm");
});

test("3. it waits for the action, shows why it failed and closes when it succeeds", async () => {
  const app = await start();
  await app.press("id:ask-delete");
  await app.waitFor("id:delete-confirm");
  await app.press("id:delete-confirm");
  await app.keyboard.press("Escape");
  await app.waitFor("text:The server did not answer.");
  expect(app.accessibility("id:delete-error")?.role).toBe("alert");
  await app.press("id:delete-confirm");
  await app.waitUntil(() => !app.shows("id:delete-error"));
  await app.waitUntil(() => !app.shows("text:Delete this project?"));
});

test("4. a failure is gone when the question is asked again", async () => {
  const app = await start();
  await app.press("id:ask-delete");
  await app.waitFor("id:delete-confirm");
  await app.press("id:delete-confirm");
  await app.waitFor("id:delete-error");
  await app.press("id:delete-cancel");
  await app.waitUntil(() => !app.shows("text:Delete this project?"));
  await app.press("id:ask-delete");
  await app.waitFor("id:delete-confirm");
  expect(app.shows("id:delete-error")).toBe(false);
});

test("5. a condition holds the agreeing button back", async () => {
  const app = await start();
  await app.press("id:ask-wipe");
  await app.waitFor("id:wipe-word");
  expect(app.accessibility("id:wipe-confirm")?.disabled).toBe(true);
  await app.type("id:wipe-word", "wipe");
  await app.waitUntil(() => app.accessibility("id:wipe-confirm")?.disabled !== true);
  await app.press("id:wipe-confirm");
  await app.waitUntil(() => !app.shows("id:wipe-word"));
});

test("6. Cancel is in the app's language", async () => {
  const app = await start();
  await app.press("id:locale-zh");
  await app.press("id:ask-revoke");
  await app.waitFor("id:revoke-cancel");
  expect(app.accessibility("id:revoke-cancel")?.name).toBe("取消");
});

test("7. a failure is announced once where the platform does not read it by itself", async () => {
  const said = async (platform: "ios" | "macos") => {
    const messages: string[] = [];
    const app = await start({
      platform,
      modules: { nsh: { announce: (message: string) => void messages.push(message) } },
    });
    await app.press("id:ask-delete");
    await app.waitFor("id:delete-confirm");
    await app.press("id:delete-confirm");
    await app.waitFor("id:delete-error");
    return messages;
  };
  expect(await said("ios")).toEqual(["The server did not answer."]);
  expect(await said("macos")).toEqual([]);
});
