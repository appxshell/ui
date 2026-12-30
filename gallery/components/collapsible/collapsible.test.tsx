import { expect, open, test } from "nsh/test";

test("1. a press opens and closes the content, which keeps its state", async () => {
  const app = await open("./collapsible.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:Advanced");
  const height = () => app.layout("id:own")?.height ?? 0;
  const closed = height();
  await app.press("id:own-trigger");
  await app.waitUntil(() => height() > closed + 20);
  await app.type("id:port", "8080");
  await app.press("id:own-trigger");
  await app.waitUntil(() => height() === closed);
  await app.press("id:own-trigger");
  await app.waitUntil(() => height() > closed + 20);
  expect(app.value("id:port")).toBe("8080");
});

test("2. shows its content at first with defaultOpen", async () => {
  const app = await open("./collapsible.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:First content");
});

test("3. a controlled one asks, and the app decides", async () => {
  const app = await open("./collapsible.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:asked 0");
  const closed = app.layout("id:kept")?.height ?? 0;
  await app.press("id:kept-trigger");
  await app.waitFor("text:asked 1");
  await app.wait(300);
  expect(app.layout("id:kept")?.height).toBe(closed);
  await app.press("id:open");
  await app.waitUntil(() => (app.layout("id:kept")?.height ?? 0) > closed);
});

test("4. can be disabled", async () => {
  const app = await open("./collapsible.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:Off");
  expect(app.enabled("id:off-trigger")).toBe(false);
});
