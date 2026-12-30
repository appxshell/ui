// Form page recipe: acceptance tests.

import { expect, open, test } from "nsh/test";

const fixture = async (platform: "macos" | "ios" = "macos") => {
  const app = await open("./FormPage.fixture.tsx", { platform });
  await app.waitFor("id:form-save");
  return app;
};

test("1. saving with errors names them and goes to the first", async () => {
  const app = await fixture();
  await app.press("id:form-save");
  await app.waitFor("text:Enter a name.");
  expect(app.shows("text:Enter an address without spaces.")).toBe(true);
  expect(app.shows("text:saved ")).toBe(true);
  await app.keyboard.press("L");
  await app.waitUntil(() => !app.shows("text:Enter a name."));
});

test("2. an error goes as soon as the value is right", async () => {
  const app = await fixture();
  await app.press("id:form-save");
  await app.waitFor("text:Enter a name.");
  await app.type("id:form-name", "Lab");
  await app.waitUntil(() => !app.shows("text:Enter a name."));
});

test("3. a valid form is saved, on a phone too", async () => {
  const app = await fixture("ios");
  await app.type("id:form-name", "Lab");
  await app.type("id:form-address", "10.0.0.2");
  await app.press("id:form-save");
  await app.waitFor('text:saved {"name":"Lab","address":"10.0.0.2","compress":true}');
});

test("4. the button rides on the keyboard", async () => {
  const app = await fixture("ios");
  const bottom = () => {
    const box = app.layout("id:form-save");
    return box ? box.y + box.height : 0;
  };
  const rest = bottom();
  await app.setKeyboardHeight(300);
  await app.waitUntil(() => rest - bottom() > 200);
});
