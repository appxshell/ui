import { describe, expect, test } from "bun:test";

import { APPLE, BUILT_INS, INK, SHELL_UI } from "./builtins";
import { contrast, parseColor } from "./color";
import type { ThemeFile } from "./format";
import { resolveTheme } from "./resolve";
import { validateTheme } from "./validate";

const color = (v: string) => parseColor(v)!;

describe("contrast", () => {
  test("black on white is 21:1", () => {
    expect(contrast(color("#000"), color("#fff"))).toBeCloseTo(21, 5);
  });
  test("#777 on white is just under 4.5:1", () => {
    expect(contrast(color("#777777"), color("#ffffff"))).toBeCloseTo(4.48, 2);
  });
  test("oklch and hex read the same color", () => {
    expect(contrast(color("oklch(1 0 0)"), color("#ffffff"))).toBeCloseTo(1, 3);
  });
  test("color-mix with transparent keeps the hue and lowers alpha", () => {
    const mixed = parseColor("color-mix(in oklch, #0000ff 12%, transparent)")!;
    expect(mixed.a).toBeCloseTo(0.12, 3);
    expect(mixed.b).toBeGreaterThan(0.9);
  });
});

describe("built-in themes", () => {
  for (const theme of BUILT_INS) {
    test(`${theme.ui.id} passes every import check`, () => {
      const result = validateTheme(JSON.stringify(theme), { builtins: BUILT_INS });
      expect(result.errors).toEqual([]);
    });
  }
  test("Shell UI builds on Ink and suggests the ink style", () => {
    expect(SHELL_UI.ui.extends).toBe(INK.ui.id);
    expect(resolveTheme(SHELL_UI, { builtins: BUILT_INS }).style).toBe("ink");
  });
  test("Shell UI takes the brand radii", () => {
    const { theme } = resolveTheme(SHELL_UI, { builtins: BUILT_INS }).cssVars;
    expect([theme.radius, theme["radius-container"], theme["radius-modal"]]).toEqual(["6px", "10px", "14px"]);
  });
});

describe("resolution", () => {
  test("an app's accent becomes primary", () => {
    const accent = { light: "oklch(0.5915 0.2202 269.602)", dark: "oklch(0.6938 0.1604 272.175)" };
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS, accent });
    expect(r.cssVars.light.primary).toBe(accent.light);
  });
  test("an accent too light for white text gets black text", () => {
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS, accent: { light: "#3DD6C3", dark: "#3DD6C3" } });
    expect(r.cssVars.light["primary-foreground"]).toBe("oklch(0 0 0)");
    expect(r.adjustments.length).toBeGreaterThan(0);
  });
  test("white stays on Apple's system blue (decision 0007)", () => {
    const r = resolveTheme(APPLE, { builtins: BUILT_INS, systemAccent: "#007AFF" });
    expect(r.cssVars.light["primary-foreground"]).toBe("oklch(1 0 0)");
    expect(r.adjustments).toEqual([]);
  });
  test("paper stays on DSH Shell's product color (decision 0007)", () => {
    const accent = { light: "oklch(0.5915 0.2202 269.602)", dark: "oklch(0.6938 0.1604 272.175)" };
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS, accent });
    expect(r.cssVars.light["primary-foreground"]).toBe(SHELL_UI.cssVars.light?.["primary-foreground"]);
  });
  test("touch sizing raises control heights and the hit target", () => {
    const r = resolveTheme(APPLE, { builtins: BUILT_INS, touch: true });
    expect(r.cssVars.theme["control-md"]).toBe("44px");
    expect(r.cssVars.theme["hit-min"]).toBe("44px");
  });
  test("only modal and float carry shadows", () => {
    const r = resolveTheme(INK, { builtins: BUILT_INS });
    expect(r.layers.content.shadow).toBeUndefined();
    expect(r.layers.float.shadow).toBeDefined();
  });
  test("terminal colors a theme leaves out are derived", () => {
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
    expect(r.cssVars.light["terminal-bright-red"]).toMatch(/^oklch\(/);
  });
});

describe("import checks", () => {
  const user = (cssVars: ThemeFile["cssVars"], ui: Partial<ThemeFile["ui"]> = {}): string =>
    JSON.stringify({ ui: { id: "dev.example.t", name: "T", version: "1.0.0", spec: 1, kind: "user", ...ui }, cssVars });

  test("a user theme extending Shell UI needs only what it changes", () => {
    const r = validateTheme(user({ light: { accent: "oklch(0.95 0.02 90)" } }, { extends: SHELL_UI.ui.id }), {
      builtins: BUILT_INS,
    });
    expect(r.errors).toEqual([]);
  });
  test("a theme without extends must give the 13 required colors", () => {
    const r = validateTheme(user({ light: { background: "#fff" } }), { builtins: BUILT_INS });
    expect(r.errors.some((e) => e.check === "completeness")).toBe(true);
  });
  test("low contrast is rejected with the pair and the ratio", () => {
    const r = validateTheme(user({ light: { "muted-foreground": "#bbbbbb" } }, { extends: SHELL_UI.ui.id }), {
      builtins: BUILT_INS,
    });
    expect(r.errors.find((e) => e.check === "contrast")?.message).toMatch(/muted-foreground on background is \d/);
  });
  test("a URL is refused", () => {
    const r = validateTheme(
      user({ theme: { "font-sans": "url(https://example.com/x.woff)" } }, { extends: SHELL_UI.ui.id }),
    );
    expect(r.errors.some((e) => e.check === "safety")).toBe(true);
  });
  test("an unknown token warns and is ignored", () => {
    const r = validateTheme(user({ light: { "brand-pink": "#f0f" } }, { extends: SHELL_UI.ui.id }), {
      builtins: BUILT_INS,
    });
    expect(r.warnings.some((w) => w.message.includes("brand-pink"))).toBe(true);
  });
  test("font size is shared by every theme", () => {
    const r = validateTheme(user({ theme: { "text-body": "18px" } }, { extends: SHELL_UI.ui.id }), {
      builtins: BUILT_INS,
    });
    expect(r.errors.some((e) => e.message.includes("shared"))).toBe(true);
  });
  test("a user theme can extend only a built-in theme", () => {
    const r = validateTheme(user({}, { extends: "dev.example.other" }), { builtins: BUILT_INS });
    expect(r.errors.some((e) => e.check === "completeness")).toBe(true);
  });
});
