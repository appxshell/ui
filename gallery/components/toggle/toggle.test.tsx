import { expect, open, test } from "nsh/test";

async function fixture() {
  const app = await open("./toggle.fixture.tsx", { platform: "macos" });
  await app.waitFor("text:pressed no");
  return app;
}

test("1. reported as a button named by its label", async () => {
  const app = await fixture();
  const node = app.accessibility("id:main");
  expect(node?.role).toBe("button");
  expect(node?.name).toBe("Pin");
});

test("2. pressing flips pressed state", async () => {
  const app = await fixture();
  await app.press("id:main");
  await app.waitFor("text:pressed yes");
});

test("3. disabled toggle refuses presses", async () => {
  const app = await fixture();
  expect(app.enabled("id:disabled")).toBe(false);
});

test("4. ref focuses the toggle", async () => {
  const app = await fixture();
  await app.waitFor("text:ref set base 0 blocked 0");
  await app.press("id:focus-ref");
  await app.keyboard.press("enter");
  await app.waitFor("text:pressed yes");
});

test("5. base press hook passes through and disabled keeps blocking", async () => {
  const app = await fixture();
  await app.waitFor("text:ref set base 0 blocked 0");
  await app.press("id:main");
  await app.waitFor("text:pressed yes");
  await app.waitFor("text:ref set base 1 blocked 0");
  await expect(app.press("id:disabled")).rejects.toThrow();
  await app.wait(50);
  expect(app.shows("text:ref set base 1 blocked 0")).toBe(true);
});

test("6. the outlined one is a hollow that holds the plate of a chosen segment while on, and the bare one is the plate", async () => {
  const app = await fixture();
  const plate = app.viewStyle("id:views-plate");
  const track = app.viewStyle("id:marks");
  const width = app.layout("id:main")?.width;
  const hollow = () => {
    expect(app.viewStyle("id:main")?.backgroundColor).toBe(track?.backgroundColor);
    expect(app.viewStyle("id:main")?.boxShadow).toEqual(track?.boxShadow);
  };
  expect(track?.boxShadow ?? []).not.toEqual([]);
  hollow();
  expect(app.viewStyle("id:main-plate")).toBeNull();
  expect(app.viewStyle("id:bare")?.boxShadow ?? []).toEqual([]);
  await app.press("id:main");
  await app.waitFor("text:pressed yes");
  await app.hover("id:main");
  await app.wait(400);
  hollow();
  for (const id of ["main-plate", "bare"]) {
    expect(app.viewStyle(`id:${id}`)?.backgroundColor).toBe(plate?.backgroundColor);
    expect(app.viewStyle(`id:${id}`)?.boxShadow).toEqual(plate?.boxShadow);
  }
  expect(app.layout("id:main")?.width).toBe(width);
});

test("7. in a track a pressed toggle has the plate of a chosen segment and keeps its size", async () => {
  const app = await fixture();
  const plate = app.viewStyle("id:views-plate");
  const width = app.layout("id:marks-italic")?.width;
  await app.press("id:marks-italic");
  await app.hover("id:marks-italic");
  await app.wait(400);
  for (const id of ["marks-bold", "marks-italic"]) {
    expect(app.viewStyle(`id:${id}`)?.backgroundColor).toBe(plate?.backgroundColor);
    expect(app.viewStyle(`id:${id}`)?.boxShadow).toEqual(plate?.boxShadow);
  }
  expect(app.layout("id:marks-italic")?.width).toBe(width);
});
