import { describe, expect, test } from "bun:test";

import { APPLE, BUILT_INS, INK, SHELL_UI } from "./builtins";
import { contrast, over, parseColor } from "./color";
import type { ThemeFile } from "./format";
import { glassPath } from "./material";
import { evaluateColors, resolveTheme } from "./resolve";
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

describe("glass (decision 0008)", () => {
  test("Shell UI puts one glass on bars, modals and overlays", () => {
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
    expect([r.layers.chrome.material, r.layers.modal.material, r.layers.float.material]).toEqual([
      "glass",
      "glass",
      "glass",
    ]);
    expect([r.layers.base.material, r.layers.content.material]).toEqual(["none", "none"]);
  });
  test("Apple keeps the system's own materials", () => {
    const r = resolveTheme(APPLE, { builtins: BUILT_INS });
    expect(r.layers.chrome.material).toBe("system");
  });
  test("high contrast turns glass solid", () => {
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS, contrastHigh: true });
    expect(r.layers.float.material).toBe("none");
  });
  for (const appearance of ["light", "dark"] as const) {
    test(`${appearance}: text on Shell UI's glass reads over the background and over the foreground`, () => {
      const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
      const colors = evaluateColors(r.cssVars.theme, r.cssVars[appearance]);
      const tint = colors.get("glass-tint")!;
      const fg = colors.get("foreground")!;
      expect(tint.a).toBeLessThan(1);
      for (const behind of [colors.get("background")!, fg]) {
        expect(contrast(fg, over(tint, behind))).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
  test("a glass tint too clear for text is made just thick enough", () => {
    const clear: ThemeFile = {
      ui: { id: "dev.example.clear", name: "Clear", version: "1.0.0", spec: 1, kind: "user", extends: SHELL_UI.ui.id },
      cssVars: { light: { "glass-tint": "color-mix(in oklch, var(--background) 10%, transparent)" } },
    };
    const r = resolveTheme(clear, { builtins: BUILT_INS });
    const colors = evaluateColors(r.cssVars.theme, r.cssVars.light);
    const tint = colors.get("glass-tint")!;
    const fg = colors.get("foreground")!;
    expect(contrast(fg, over(tint, fg))).toBeGreaterThanOrEqual(4.5);
    expect(tint.a).toBeLessThan(0.9);
    expect(r.adjustments.some((a) => a.includes("glass-tint"))).toBe(true);
  });
});

describe("how glass is drawn (decision 0008)", () => {
  const path = (os: string, version: string, more: Partial<Parameters<typeof glassPath>[0]> = {}) =>
    glassPath({ os, version, idiom: "desktop", shaders: true, ...more });

  test("the system draws it on iOS 26, macOS 26 and Android 13 and later", () => {
    expect([path("ios", "26.0"), path("macos", "26.1"), path("android", "33")]).toEqual(["native", "native", "native"]);
  });
  test("ui's shader draws it everywhere else", () => {
    expect([path("windows", "10.0"), path("linux", "6.12"), path("web", "0.0")]).toEqual([
      "shader",
      "shader",
      "shader",
    ]);
    expect([path("macos", "15.4"), path("ios", "18.2"), path("android", "31")]).toEqual(["shader", "shader", "shader"]);
  });
  test("without shaders it is a blur where the platform draws one, otherwise solid", () => {
    expect(path("web", "0.0", { shaders: false })).toBe("blur");
    expect(path("windows", "10.0", { shaders: false })).toBe("blur");
    expect(path("linux", "6.12", { shaders: false })).toBe("solid");
    expect(path("android", "30", { shaders: false })).toBe("solid");
  });
  test("terminals and high contrast are solid", () => {
    expect(path("linux", "6.12", { idiom: "terminal" })).toBe("solid");
    expect(path("macos", "26.1", { contrastHigh: true })).toBe("solid");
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
  test("an unknown material is refused", () => {
    const r = validateTheme(
      user({}, { extends: SHELL_UI.ui.id, layers: { chrome: { material: "frosted" as "glass" } } }),
      {
        builtins: BUILT_INS,
      },
    );
    expect(r.errors.some((e) => e.message.includes("frosted"))).toBe(true);
  });
  test("a user theme can extend only a built-in theme", () => {
    const r = validateTheme(user({}, { extends: "dev.example.other" }), { builtins: BUILT_INS });
    expect(r.errors.some((e) => e.check === "completeness")).toBe(true);
  });
});
