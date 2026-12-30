// Loading page recipe: acceptance tests.

import { expect, open, test } from "nsh/test";

const fixture = async (options: { clock?: object; reducedMotion?: boolean } = {}) => {
  const app = await open("./LoadingPage.fixture.tsx", { platform: "macos", ...options });
  await app.waitFor("id:answer");
  return app;
};

test("1. a short wait shows no placeholders", async () => {
  const app = await fixture({ clock: {} });
  await app.clock!.runFor(100);
  expect(app.layout("id:placeholders")).toBeNull();
  await app.press("id:answer");
  await app.clock!.runFor(500);
  expect(app.shows("text:The build is green.")).toBe(true);
  expect(app.layout("id:placeholders")).toBeNull();
});

test("2. a longer one shows them where the rows will be, and they go when the rows come", async () => {
  const app = await fixture();
  await app.waitFor("id:placeholders");
  const before = [app.layout("id:placeholder-0"), app.layout("id:placeholder-1")];
  await app.press("id:answer");
  await app.waitFor("text:The build is green.");
  expect([app.layout("id:message-1"), app.layout("id:message-2")]).toEqual(before);
  await app.waitUntil(() => app.layout("id:placeholders") === null);
});

test("3. a failure says so and can be tried again", async () => {
  const app = await fixture();
  await app.waitFor("id:placeholders");
  await app.press("id:fail");
  await app.waitFor("text:Could not load your messages.");
  expect(app.layout("id:placeholders")).toBeNull();
  await app.press("id:retry");
  await app.waitUntil(() => app.accessibility("id:retry")?.busy === true);
  expect(app.shows("text:Could not load your messages.")).toBe(true);
  await app.press("id:answer");
  await app.waitFor("text:The build is green.");
  expect(app.layout("id:retry")).toBeNull();
});

test("4. under Reduce Motion the rows come as well", async () => {
  const app = await fixture({ reducedMotion: true });
  await app.waitFor("id:placeholders");
  await app.press("id:answer");
  await app.waitFor("text:The build is green.");
  await app.waitUntil(() => app.layout("id:placeholders") === null);
});
