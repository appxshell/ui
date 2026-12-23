import { describe, expect, test } from "bun:test";

import { APPLE, BUILT_INS, INK, MATERIAL, SHELL_UI, WINUI } from "./builtins";
import { contrast, over, parseColor, toOklch } from "./color";
import type { ThemeFile } from "./format";
import {
  DEFAULT_LAYER_CLARITY,
  GLASS_CLARITIES,
  glassPath,
  IOS_BLUR_FULL_RADIUS,
  resolveBlurFilter,
  resolvePlatformBackdrop,
} from "./material";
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
  test("Shell UI builds on Ink and built-in themes declare explicit structural controls", () => {
    expect(SHELL_UI.ui.extends).toBe(INK.ui.id);
    const s = resolveTheme(SHELL_UI, { builtins: BUILT_INS }).controls;
    const a = resolveTheme(APPLE, { builtins: BUILT_INS }).controls;
    const w = resolveTheme(WINUI, { builtins: BUILT_INS }).controls;
    const m = resolveTheme(MATERIAL, { builtins: BUILT_INS }).controls;
    expect([s.fieldEdge, a.fieldEdge, w.fieldEdge, m.fieldEdge]).toEqual([
      "box",
      "box",
      "bevel-underline",
      "filled-underline",
    ]);
    expect([s.listSelectedMark, a.listSelectedMark, w.listSelectedMark, m.listSelectedMark]).toEqual([
      "tint",
      "tint",
      "bar",
      "capsule",
    ]);
    expect([s.tabIndicator, a.tabIndicator, w.tabIndicator, m.tabIndicator]).toEqual(["line", "pill", "line", "fill"]);
  });
  test("Shell UI takes the brand radii", () => {
    const { theme } = resolveTheme(SHELL_UI, { builtins: BUILT_INS }).cssVars;
    expect([theme.radius, theme["radius-container"], theme["radius-modal"]]).toEqual(["6px", "10px", "16px"]);
  });
  test("Shell UI defines 5 distinct dark-mode elevation steps and its own precision motion", () => {
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
    const dark = evaluateColors(r.cssVars.theme, r.cssVars.dark);
    const lums = ["layer-base-bg", "layer-chrome-bg", "layer-content-bg", "layer-modal-bg", "layer-float-bg"].map(
      (k) => dark.get(k)!.r + dark.get(k)!.g + dark.get(k)!.b,
    );
    for (let i = 1; i < lums.length; i++) expect(lums[i]!).toBeGreaterThan(lums[i - 1]!);
    expect(r.motion.enter).toBe("cubic-bezier(0.23, 1, 0.32, 1)");
    expect(r.adjustments).toEqual([]);
  });
  test("Shell UI dark mode preserves physical lighting: raised knobs & plates stay brighter than tracks", () => {
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
    const dark = evaluateColors(r.cssVars.theme, r.cssVars.dark);
    const L = (v: string) => toOklch(parseColor(v)!).l;
    // Healthy dark neutral separation above card
    const cardL = toOklch(dark.get("card")!).l;
    expect(toOklch(dark.get("muted")!).l - cardL).toBeGreaterThanOrEqual(0.08);
    expect(toOklch(dark.get("border")!).l - cardL).toBeGreaterThanOrEqual(0.09);
    expect(toOklch(dark.get("accent")!).l - toOklch(dark.get("secondary")!).l).toBeGreaterThanOrEqual(0.04);
    // Raised switch thumb & slider knob clearly brighter than off track / card
    expect(L(r.controls.switch!.thumbOff!.dark!)).toBeGreaterThan(L(r.controls.switch!.trackOff!.dark!) + 0.5);
    expect(L(r.controls.slider!.thumbFill!.dark!)).toBeGreaterThan(cardL + 0.6);
    // Raised segmented / pill plate brighter than recessed track
    expect(L(r.controls.faces!.segmentedPlate!.dark!.background!)).toBeGreaterThan(
      L(r.controls.faces!.segmentedTrack!.dark!.background!) + 0.1,
    );
  });
  test("destructive-foreground stays legible independently of primary-foreground", () => {
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
    const dark = evaluateColors(r.cssVars.theme, r.cssVars.dark);
    expect(contrast(dark.get("destructive-foreground")!, dark.get("destructive")!)).toBeGreaterThanOrEqual(3);
    expect(r.cssVars.dark["destructive-foreground"]).not.toBe(r.cssVars.dark["primary-foreground"]);
  });
  test("all built-in themes pass every solid foreground/background contrast pair with zero adjustments", () => {
    const pairs: readonly [string, string][] = [
      ["primary-foreground", "primary"],
      ["destructive-foreground", "destructive"],
      ["info-foreground", "info"],
      ["success-foreground", "success"],
      ["warning-foreground", "warning"],
    ];
    for (const theme of BUILT_INS) {
      const r = resolveTheme(theme, { builtins: BUILT_INS });
      expect(r.adjustments).toEqual([]);
      for (const app of ["light", "dark"] as const) {
        const c = evaluateColors(r.cssVars.theme, r.cssVars[app]);
        for (const [fg, bg] of pairs) {
          expect(contrast(c.get(fg)!, c.get(bg)!)).toBeGreaterThanOrEqual(3);
        }
      }
    }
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
    const appleDesktop = resolveTheme(APPLE, { builtins: BUILT_INS, touch: false });
    const appleTouch = resolveTheme(APPLE, { builtins: BUILT_INS, touch: true });
    expect(appleDesktop.cssVars.theme.radius).toBe("8px");
    expect(appleDesktop.cssVars.theme["button-radius"]).toBe("6px");
    expect(appleDesktop.cssVars.theme["focus-ring-width"]).toBe(3);
    expect(appleTouch.cssVars.theme["button-radius"]).toBe("999px");
    expect(appleTouch.cssVars.theme["control-md"]).toBe("44px");
    expect(appleTouch.cssVars.theme["hit-min"]).toBe("44px");
    expect(appleDesktop.cssVars.theme["space-button-x"]).toBe("12px");
    expect(appleDesktop.cssVars.theme["space-button-icon-x"]).toBe("10px");
    expect(appleTouch.cssVars.theme["space-control-x"]).toBe("14px");
    expect(appleTouch.cssVars.theme["space-button-x"]).toBe("20px");
    expect(appleTouch.cssVars.theme["space-button-icon-x"]).toBe("16px");

    const shellTouch = resolveTheme(SHELL_UI, { builtins: BUILT_INS, touch: true });
    expect(shellTouch.cssVars.theme["space-control-x"]).toBe("14px");
    expect(shellTouch.cssVars.theme["space-button-x"]).toBe("18px");
    expect(shellTouch.cssVars.theme["space-button-icon-x"]).toBe("14px");

    const winuiDesktop = resolveTheme(WINUI, { builtins: BUILT_INS, touch: false });
    const winuiTouch = resolveTheme(WINUI, { builtins: BUILT_INS, touch: true });
    expect(winuiDesktop.cssVars.light.primary).toContain("oklch(0.49147 0.15959 254.594)");
    expect(winuiDesktop.cssVars.dark.primary).toContain("oklch(0.80403 0.12199 230.822)");
    expect(winuiDesktop.cssVars.theme["control-md"]).toBe("32px");
    expect(winuiDesktop.cssVars.theme["duration-instant"]).toBe(83);
    expect(winuiDesktop.cssVars.theme["duration-fast"]).toBe(167);
    expect(winuiDesktop.cssVars.theme["duration-base"]).toBe(250);
    expect(winuiDesktop.cssVars.theme["duration-slow"]).toBe(333);
    expect(winuiDesktop.cssVars.theme["press-scale"]).toBe(1);
    expect(winuiDesktop.window.backdrop).toBe("window");
    expect(resolveTheme(WINUI, { builtins: BUILT_INS, contrastHigh: true }).window.backdrop).toBe("none");
    expect(appleDesktop.window.backdrop).toBe("sidebar");
    expect(resolveTheme(SHELL_UI, { builtins: BUILT_INS }).window.backdrop).toBe("window");
    expect(resolveTheme(MATERIAL, { builtins: BUILT_INS }).window.backdrop).toBe("none");
    expect(winuiTouch.cssVars.theme["control-md"]).toBe("40px");

    const m3Desktop = resolveTheme(MATERIAL, { builtins: BUILT_INS, touch: false });
    const m3Touch = resolveTheme(MATERIAL, { builtins: BUILT_INS, touch: true });
    expect(m3Desktop.cssVars.light.primary).toContain("oklch(0.49552 0.13046 293.709)");
    expect(m3Desktop.cssVars.dark.primary).toContain("oklch(0.83493 0.09457 298.018)");
    expect(m3Desktop.cssVars.theme["button-radius"]).toBe("999px");
    expect(m3Desktop.cssVars.theme["control-md"]).toBe("32px");
    expect(m3Touch.cssVars.theme["control-md"]).toBe("40px");
    expect(m3Touch.cssVars.theme["control-lg"]).toBe("56px");
    expect(m3Touch.cssVars.theme["hit-min"]).toBe("48px");
    expect(m3Desktop.cssVars.theme["space-button-x"]).toBe("16px");
    expect(m3Desktop.cssVars.theme["space-button-icon-x"]).toBe("12px");
    expect(m3Touch.cssVars.theme["space-control-x"]).toBe("16px");
    expect(m3Touch.cssVars.theme["space-button-x"]).toBe("24px");
    expect(m3Touch.cssVars.theme["space-button-icon-x"]).toBe("16px");
    expect(winuiTouch.cssVars.theme["space-button-x"]).toBe("16px");
    expect(winuiTouch.cssVars.theme["space-button-icon-x"]).toBe("12px");
    expect(m3Desktop.cssVars.theme["radius-container"]).toBe("16px");
    expect(m3Desktop.cssVars.theme["duration-instant"]).toBe(100);
    expect(m3Desktop.cssVars.theme["duration-fast"]).toBe(150);
    expect(m3Desktop.cssVars.theme["duration-base"]).toBe(250);
  });
  test("Material dynamically tints all neutral tonal surfaces and dividers from the primary seed hue", () => {
    const seeds = [
      { name: "Link Teal", accent: { light: "oklch(0.55 0.145 178)", dark: "oklch(0.72 0.13 178)" } },
      { name: "Ops Orange", accent: { light: "oklch(0.58 0.185 45)", dark: "oklch(0.74 0.155 52)" } },
      { name: "DSH Indigo", accent: { light: "oklch(0.5915 0.2202 269.602)", dark: "oklch(0.6938 0.1604 272.175)" } },
    ];
    const hueDist = (a: number, b: number) => {
      const d = Math.abs(a - b) % 360;
      return d > 180 ? 360 - d : d;
    };
    for (const seed of seeds) {
      const r = resolveTheme(MATERIAL, { builtins: BUILT_INS, accent: seed.accent });
      const light = evaluateColors(r.cssVars.theme, r.cssVars.light);
      const dark = evaluateColors(r.cssVars.theme, r.cssVars.dark);
      const lightHue = toOklch(light.get("primary")!).h;
      const darkHue = toOklch(dark.get("primary")!).h;
      for (const token of ["background", "card", "popover", "muted", "secondary", "line", "foreground"]) {
        expect(hueDist(toOklch(light.get(token)!).h, lightHue)).toBeLessThan(2);
        expect(hueDist(toOklch(dark.get(token)!).h, darkHue)).toBeLessThan(2);
      }
      // Option A Light: canvas brightest, tonal cards stepped subtly darker, borderless
      expect(toOklch(light.get("background")!).l).toBeGreaterThan(toOklch(light.get("card")!).l);
      expect(toOklch(light.get("card")!).l).toBeGreaterThan(toOklch(light.get("popover")!).l);
      expect(toOklch(light.get("popover")!).l).toBeGreaterThan(toOklch(light.get("muted")!).l);
      expect(r.cssVars.light["layer-content-border"]).toBe("transparent");
      // Option A Dark: progressive 5-level tonal lift
      expect(toOklch(dark.get("background")!).l).toBeLessThan(toOklch(dark.get("card")!).l);
      expect(toOklch(dark.get("card")!).l).toBeLessThan(toOklch(dark.get("popover")!).l);
      expect(toOklch(dark.get("popover")!).l).toBeLessThan(toOklch(dark.get("layer-modal-bg")!).l);
      expect(toOklch(dark.get("layer-modal-bg")!).l).toBeLessThan(toOklch(dark.get("muted")!).l);
      // High contrast keeps dynamic hue and restores explicit surface borders with >= 7:1 body contrast
      const hc = resolveTheme(MATERIAL, { builtins: BUILT_INS, accent: seed.accent, contrastHigh: true });
      const hcLight = evaluateColors(hc.cssVars.theme, hc.cssVars.light);
      const hcDark = evaluateColors(hc.cssVars.theme, hc.cssVars.dark);
      expect(hc.cssVars.light["layer-content-border"]).toBe("var(--border)");
      expect(contrast(hcLight.get("muted-foreground")!, hcLight.get("card")!)).toBeGreaterThanOrEqual(7);
      expect(contrast(hcDark.get("muted-foreground")!, hcDark.get("card")!)).toBeGreaterThanOrEqual(7);
    }
    // Achromatic seed stays clean neutral grey
    const neutral = resolveTheme(MATERIAL, { builtins: BUILT_INS, accent: { light: "#222222", dark: "#e5e5e5" } });
    const neutralLight = evaluateColors(neutral.cssVars.theme, neutral.cssVars.light);
    expect(toOklch(neutralLight.get("card")!).c).toBeLessThan(0.001);
  });
  test("every built-in theme defines distinct destructive color palettes and explicit controls data", () => {
    const resolved = [SHELL_UI, APPLE, WINUI, MATERIAL].map((t) => resolveTheme(t, { builtins: BUILT_INS }));
    const darkDestructives = new Set(resolved.map((r) => r.cssVars.dark.destructive));
    expect(darkDestructives.size).toBe(4);
    // WinUI Dark & Material Dark use light pastel danger fills with dark foreground ink
    const winuiDark = resolved[2]!;
    const materialDark = resolved[3]!;
    expect(winuiDark.cssVars.dark["destructive-foreground"]).toBe("oklch(0 0 0)");
    expect(toOklch(parseColor(materialDark.cssVars.dark.destructive as string)!).l).toBeGreaterThan(0.75);
    expect(toOklch(parseColor(materialDark.cssVars.dark["destructive-foreground"] as string)!).l).toBeLessThan(0.4);
    // Explicit data-driven control archetypes (no platform inference from switch combinations)
    expect(resolved[0]!.controls.spinnerKind).toBe("ring");
    expect(resolved[1]!.controls.spinnerKind).toBe("spokes");
    expect(resolved[2]!.controls.spinnerKind).toBe("arc");
    expect(resolved[2]!.controls.progressSweep).toBe("dual");
    expect(resolved[3]!.controls.tooltipSurface).toBe("inverse");
    // Custom theme extending WinUI can override control data cleanly
    const custom: ThemeFile = {
      ui: {
        id: "dev.example.warm-winui",
        name: "Warm WinUI",
        version: "1.0.0",
        spec: 1,
        kind: "user",
        extends: WINUI.ui.id,
        controls: {
          spinnerKind: "ring",
          focusDouble: {
            light: { inner: "oklch(1 0 0)", outer: "oklch(0.52 0.18 42)" },
            dark: { inner: "oklch(0.14 0 0)", outer: "oklch(0.8 0.14 55)" },
          },
        },
      },
      cssVars: {},
    };
    const rCustom = resolveTheme(custom, { builtins: BUILT_INS });
    expect(rCustom.controls.spinnerKind).toBe("ring");
    expect(rCustom.controls.progressSweep).toBe("dual");
    expect(rCustom.controls.focusDouble?.light?.outer).toBe("oklch(0.52 0.18 42)");
  });
  test("palette and controls support relative OKLCH syntax: oklch(from {primary} L calc(c * k) calc(h + d))", () => {
    const derived: ThemeFile = {
      ui: {
        id: "dev.example.relative-oklch",
        name: "Relative OKLCH",
        version: "1.0.0",
        spec: 1,
        kind: "user",
        extends: SHELL_UI.ui.id,
      },
      cssVars: {
        light: {
          primary: "oklch(0.55 0.14 260)",
          secondary: "oklch(from {primary} 0.94 calc(c * 0.15) calc(h + 12))",
          accent: "oklch(from {primary} 0.92 calc(c * 0.25) calc(h - 10))",
        },
        dark: {
          primary: "oklch(0.72 0.14 260)",
          secondary: "oklch(from {primary} 0.28 calc(c * 0.2) calc(h + 12))",
        },
      },
    };
    const r = resolveTheme(derived, { builtins: BUILT_INS });
    expect(r.cssVars.light.secondary).toMatch(/^oklch\(/);
    const primLch = toOklch(parseColor(r.cssVars.light.primary as string)!);
    const secLch = toOklch(parseColor(r.cssVars.light.secondary as string)!);
    expect(secLch.l).toBeCloseTo(0.94, 2);
    expect(secLch.c).toBeCloseTo(primLch.c * 0.15, 3);
    expect(secLch.h).toBeCloseTo(primLch.h + 12, 0);
    // WinUI primary bevel border resolves relative to custom accent
    const winuiOps = resolveTheme(WINUI, {
      builtins: BUILT_INS,
      accent: { light: "oklch(0.58 0.185 45)", dark: "oklch(0.74 0.155 52)" },
    });
    const bevel = winuiOps.controls.faces?.primary?.light?.rest?.borderBottom ?? "";
    expect(bevel).toMatch(/^oklch\(/);
    expect(bevel).not.toContain("from");
    const opsHue = toOklch(parseColor(winuiOps.cssVars.light.primary as string)!).h;
    expect(toOklch(parseColor(bevel)!).h).toBeCloseTo(opsHue - 1.632, 0);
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
    test(`${appearance}: text on Shell UI's glass reads over the backdrop range`, () => {
      const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
      const colors = evaluateColors(r.cssVars.theme, r.cssVars[appearance]);
      const tint = colors.get("glass-tint")!;
      const fg = colors.get("foreground")!;
      const bg = colors.get("background")!;
      const mid = { r: bg.r * 0.7 + fg.r * 0.3, g: bg.g * 0.7 + fg.g * 0.3, b: bg.b * 0.7 + fg.b * 0.3, a: 1 };
      expect(tint.a).toBeLessThan(0.75);
      for (const behind of [bg, mid]) {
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
    const bg = colors.get("background")!;
    const mid = { r: bg.r * 0.7 + fg.r * 0.3, g: bg.g * 0.7 + fg.g * 0.3, b: bg.b * 0.7 + fg.b * 0.3, a: 1 };
    expect(contrast(fg, over(tint, mid))).toBeGreaterThanOrEqual(4.5);
    expect(tint.a).toBeLessThan(0.75);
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
  test("theme clarity table defines all four tiers, iOS full-strength blur radius, and supports per-theme overrides", () => {
    expect(IOS_BLUR_FULL_RADIUS).toBe(30);
    expect(DEFAULT_LAYER_CLARITY).toEqual({
      base: "bar",
      content: "regular",
      chrome: "bar",
      modal: "frosted",
      float: "regular",
    });
    expect(Object.keys(GLASS_CLARITIES).toSorted()).toEqual(["bar", "clear", "frosted", "regular"]);
    expect(GLASS_CLARITIES.clear.iosMaterial).toBe("ultraThin");
    expect(GLASS_CLARITIES.regular.iosMaterial).toBe("regular");
    expect(GLASS_CLARITIES.frosted.iosMaterial).toBe("thick");
    expect(GLASS_CLARITIES.bar.iosMaterial).toBe("chrome");

    const custom: ThemeFile = {
      ui: {
        id: "dev.example.custom-glass",
        name: "Custom Glass",
        version: "1.0.0",
        spec: 1,
        kind: "user",
        extends: SHELL_UI.ui.id,
        controls: {
          glassClarities: {
            frosted: { blur: 28, tintScale: 0.9 },
          },
        },
      },
      cssVars: {},
    };
    const resolved = resolveTheme(custom, { builtins: BUILT_INS });
    expect(resolved.controls.glassClarities?.frosted).toEqual({ blur: 28, tintScale: 0.9 });
  });
  test("platform backdrop & blur filter obey iOS 30px, macOS semantic blending, and Windows popup-only rules", () => {
    // iOS always emits fixed blur(30px) and selects thickness solely via ios.backdropMaterial
    expect(resolveBlurFilter("ios", GLASS_CLARITIES.clear, 1.75)).toBe("blur(30px)");
    expect(resolveBlurFilter("ios", GLASS_CLARITIES.frosted, 1.42)).toBe("blur(30px)");
    expect(resolvePlatformBackdrop("ios", "float", GLASS_CLARITIES.clear, "popup", "menu")).toEqual({
      ios: { backdropMaterial: "ultraThin" },
    });
    expect(resolvePlatformBackdrop("ios", "chrome", GLASS_CLARITIES.bar, "view", "header")).toEqual({
      ios: { backdropMaterial: "chrome" },
    });

    // macOS popups and sidebar/titlebar use behindWindow + active; in-window panels use withinWindow
    expect(resolveBlurFilter("macos", GLASS_CLARITIES.regular, 1.65)).toBe("blur(14px) saturate(165%)");
    expect(resolvePlatformBackdrop("macos", "float", GLASS_CLARITIES.regular, "popup", "menu")).toEqual({
      macos: { backdrop: { material: "menu", blending: "behindWindow", state: "active" } },
    });
    expect(resolvePlatformBackdrop("macos", "float", GLASS_CLARITIES.regular, "popup", "tooltip")).toEqual({
      macos: { backdrop: { material: "toolTip", blending: "behindWindow", state: "active" } },
    });
    expect(resolvePlatformBackdrop("macos", "chrome", GLASS_CLARITIES.bar, "view", "sidebar")).toEqual({
      macos: { backdrop: { material: "sidebar", blending: "behindWindow", state: "active" } },
    });
    expect(resolvePlatformBackdrop("macos", "modal", GLASS_CLARITIES.frosted, "view", "sheet")).toEqual({
      macos: { backdrop: { material: "sheet", blending: "withinWindow" } },
    });

    // Windows emits blur backdrop only on popup hosts, never on in-window views
    expect(resolvePlatformBackdrop("windows", "float", GLASS_CLARITIES.regular, "popup", "popover")).toEqual({
      windows: { backdrop: { material: "blur" } },
    });
    expect(resolvePlatformBackdrop("windows", "modal", GLASS_CLARITIES.frosted, "view", "sheet")).toEqual({});
  });
  test("extending a theme deep-merges nested ui.controls faces and switch overrides without losing parent keys", () => {
    const custom: ThemeFile = {
      ui: {
        id: "dev.example.deep-merge",
        name: "Deep Merge",
        version: "1.0.0",
        spec: 1,
        kind: "user",
        extends: WINUI.ui.id,
        controls: {
          faces: {
            primary: {
              light: {
                hover: { background: "oklch(0.5 0.15 240)" },
              },
            },
          },
          switch: {
            trackOff: { light: "oklch(0.88 0 0)" },
          },
        },
      },
      cssVars: {},
    };
    const baseWin = resolveTheme(WINUI, { builtins: BUILT_INS });
    const merged = resolveTheme(custom, { builtins: BUILT_INS });
    // Overridden light hover is applied while parent light rest & dark faces stay intact
    expect(merged.controls.faces?.primary?.light?.hover?.background).toBe("oklch(0.5 0.15 240)");
    expect(merged.controls.faces?.primary?.light?.rest).toEqual(baseWin.controls.faces?.primary?.light?.rest);
    expect(merged.controls.faces?.primary?.dark).toEqual(baseWin.controls.faces?.primary?.dark);
    expect(merged.controls.faces?.outline).toEqual(baseWin.controls.faces?.outline);
    // Switch partial trackOff preserves parent dark trackOff and sizes
    expect(merged.controls.switch?.trackOff?.light).toBe("oklch(0.88 0 0)");
    expect(merged.controls.switch?.trackOff?.dark).toEqual(baseWin.controls.switch?.trackOff?.dark);
    expect(merged.controls.switch?.sizes).toEqual(baseWin.controls.switch?.sizes);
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
  test("an unknown window backdrop is refused", () => {
    const r = validateTheme(user({}, { extends: SHELL_UI.ui.id, window: { backdrop: "mica" as "window" } }), {
      builtins: BUILT_INS,
    });
    expect(r.errors.some((e) => e.message.includes("ui.window.backdrop"))).toBe(true);
  });
  test("a user theme can extend only a built-in theme", () => {
    const r = validateTheme(user({}, { extends: "dev.example.other" }), { builtins: BUILT_INS });
    expect(r.errors.some((e) => e.check === "completeness")).toBe(true);
  });
  test("invalid ui.controls enums, glassClarities ranges, and non-OKLCH face paints are rejected", () => {
    const bad = validateTheme(
      user(
        {},
        {
          extends: SHELL_UI.ui.id,
          controls: {
            menuHighlight: "neon" as "accent",
            glassClarities: {
              frosted: { blur: -5, tintScale: 1.5 },
            },
            faces: {
              card: { light: { background: "#ffffff", border: "token:does-not-exist" } },
            },
          },
        },
      ),
      { builtins: BUILT_INS },
    );
    expect(bad.errors.some((e) => e.message.includes("menuHighlight"))).toBe(true);
    expect(bad.errors.some((e) => e.message.includes("glassClarities.frosted.blur"))).toBe(true);
    expect(bad.errors.some((e) => e.message.includes("glassClarities.frosted.tintScale"))).toBe(true);
    expect(bad.errors.some((e) => e.message.includes("OKLCH"))).toBe(true);
    expect(bad.errors.some((e) => e.check === "references" && e.message.includes("does-not-exist"))).toBe(true);
  });
});
