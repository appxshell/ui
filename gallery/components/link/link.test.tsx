import { expect, open, test } from "nsh/test";

test("1. reported as a link named by its label", async () => {
  const app = await open("./link.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:clicks 0");
  const node = app.accessibility("id:main");
  expect(node?.role).toBe("link");
  expect(node?.name).toContain("Open documentation");
});

test("2. pressing triggers onPress and disabled link refuses presses", async () => {
  const app = await open("./link.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:clicks 0");
  await app.press("id:main");
  await app.waitFor("text:clicks 1");
  expect(app.enabled("id:disabled")).toBe(false);
});

test("3. ref focuses the link", async () => {
  const app = await open("./link.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:ref set opened 0 blocked 0");
  await app.press("id:focus-ref");
  await app.keyboard.press("enter");
  await app.waitFor("text:clicks 1");
});

test("4. base open props pass through and disabled link keeps blocking", async () => {
  const app = await open("./link.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:ref set opened 0 blocked 0");
  await app.press("id:main");
  await app.waitFor("text:clicks 1");
  await app.waitFor("text:ref set opened 1 blocked 0");
  await expect(app.press("id:disabled-base")).rejects.toThrow();
  await app.wait(50);
  expect(app.shows("text:ref set opened 1 blocked 0")).toBe(true);
});

test("5. an icon made from a signal follows it", async () => {
  const app = await open("./link.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:copy");
  await app.press("id:copy");
  await app.waitFor("text:done");
  expect(app.shows("text:copy")).toBe(false);
});
