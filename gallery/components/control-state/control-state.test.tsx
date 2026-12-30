// One state looks the same on every control (docs/design/interaction-and-motion.md, section 1).

import { expect, open, test } from "nsh/test";

async function fixture(theme: string, appearance = "light") {
  const app = await open("./control-state.fixture.tsx", {
    storage: { theme, appearance },
    platform: "macos",
    colorScheme: appearance === "dark" ? "dark" : "light",
  });
  await app.waitFor("id:button");
  return app;
}

type App = Awaited<ReturnType<typeof fixture>>;

const fill = (app: App, id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;

async function hovered(app: App, id: string) {
  await app.hover(`id:${id}`);
  return fill(app, id);
}

for (const theme of ["apple", "winui", "material"]) {
  for (const appearance of ["light", "dark"]) {
    test(`${theme}, ${appearance}: an outlined toggle rests and hovers as a bare button does`, async () => {
      const app = await fixture(theme, appearance);
      const bare = fill(app, "button-ghost");
      expect(fill(app, "toggle")).toBe(bare);
      const lit = await hovered(app, "button-ghost");
      expect(lit).not.toBe(bare);
      expect(await hovered(app, "toggle")).toBe(lit);
    });

    test(`${theme}, ${appearance}: a secondary button answers the pointer`, async () => {
      const app = await fixture(theme, appearance);
      const rest = fill(app, "button");
      const button = await hovered(app, "button");
      // A step the eye can see, about 1% of the range.
      const level = (color: string | null | undefined) => Number.parseInt(color?.slice(1, 3) ?? "", 16);
      if (theme !== "material") expect(Math.abs(level(button) - level(rest))).toBeGreaterThanOrEqual(3);
    });

    test(`${theme}, ${appearance}: a field answers the pointer as a select trigger does, or not at all`, async () => {
      const app = await fixture(theme, appearance);
      const rest = fill(app, "field-container");
      const field = await hovered(app, "field-container");
      await app.hover("role:combobox[Region]");
      const trigger = app.viewStyle("role:combobox[Region]")?.backgroundColor;
      expect(trigger).toBeDefined();
      expect(field).toBe(theme === "winui" ? trigger : rest);
    });
  }
}

for (const theme of ["shellui", "apple", "winui", "material"]) {
  test(`${theme}: what is chosen keeps its fill under the pointer`, async () => {
    const app = await fixture(theme);
    // Shell UI's outlined toggle is a hollow, and what is chosen is the plate in it.
    const chosen = theme === "shellui" ? "toggle-pressed-plate" : "toggle-pressed";
    const toggle = fill(app, chosen);
    expect(toggle).toBeDefined();
    expect(toggle).not.toBe(fill(app, "toggle"));
    await app.hover("id:toggle-pressed");
    expect(fill(app, chosen)).toBe(toggle);
    const row = fill(app, "row-selected");
    const other = await hovered(app, "row");
    // WinUI marks the row with a bar, and its fill is that of any row under the pointer.
    if (theme !== "winui") expect(await hovered(app, "row-selected")).toBe(row);
    expect(other).not.toBe(row);
  });

  test(`${theme}: a soft badge is as high as a solid one`, async () => {
    const app = await fixture(theme);
    expect(app.layout("id:badge-soft")?.height).toBe(app.layout("id:badge-solid")?.height);
  });

  test(`${theme}: the close button is level with the title`, async () => {
    const app = await fixture(theme);
    await app.press("id:open");
    await app.waitFor("text:Pair new device");
    const middle = (selector: string) => {
      const box = app.layout(selector);
      return box ? box.y + box.height / 2 : undefined;
    };
    expect(middle("id:dialog-close")).toBe(middle("text:Pair new device"));
  });
}
