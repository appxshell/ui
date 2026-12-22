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
