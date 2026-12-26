import { describe, expect, test } from "bun:test";

import { APPLE, BUILT_INS, INK, MATERIAL, SHELL_UI, WINUI } from "./builtins";
import { contrast, encodeSrgb, over, parseColor, toOklch } from "./color";
import { LAYERS, type ThemeFile } from "./format";
import {
  applyMaterialOptics,
  BASE_MATERIALS,
  type BaseMaterial,
  DEFAULT_GLASS_STYLE,
  DEFAULT_LAYER_MATERIAL,
  DERIVED_MATERIAL_RECIPES,
  DERIVED_MATERIALS,
  type DerivedMaterial,
  GLASS_STYLES,
  glassStyleSpec,
  glassVeil,
  IOS_BLUR_FULL_RADIUS,
  isBaseMaterial,
  isTintedGlass,
  liquidGlassBlur,
  MATERIAL_INTENSITIES,
  MATERIAL_PRESETS,
  MATERIAL_REGISTRY,
  type MaterialHost,
  type MaterialPreset,
  normalizeMaterialProp,
  PROGRESSIVE_BLUR_LAYERS,
  resolveBlurKernel,
  resolveCssBackdropFilter,
  resolveCssBlurRadius,
  resolveCssMaterialStyle,
  resolveEdgeFadeMask,
  resolveGlassStain,
  resolveGlassTransfer,
  resolveMaterialIntensity,
  resolveMaterialPath,
  resolvePlatformBackdrop,
  resolveProgressiveBlurLayers,
  resolveTintedFill,
  resolveTintedTransfer,
  TINTED_GLASS,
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
  test("an app's accent becomes primary, as deep as the label on it needs (decision 0015)", () => {
    const accents = [
      { light: "#4D6BFE", dark: "#7B93FF" },
      { light: "#0284C7", dark: "#38BDF8" },
      { light: "#B07206", dark: "#F2B43C" },
    ];
    for (const accent of accents) {
      const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS, accent });
      for (const mode of ["light", "dark"] as const) {
        const given = color(accent[mode]);
        const primary = color(r.cssVars[mode].primary as string);
        const label = color(r.cssVars[mode]["primary-foreground"] as string);
        expect(contrast(label, primary)).toBeGreaterThanOrEqual(4.95);
        if (contrast(label, given) >= 5) expect(r.cssVars[mode].primary).toBe(accent[mode]);
        else expect(Math.abs(toOklch(primary).l - toOklch(given).l)).toBeLessThan(0.06);
        expect(Math.abs(toOklch(primary).h - toOklch(given).h)).toBeLessThan(5);
      }
    }
  });
  test("the system's accent is drawn as given (decision 0007)", () => {
    const accent = { light: "#007AFF", dark: "#0A84FF" };
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS, accent, exactAccent: true });
    expect([r.cssVars.light.primary, r.cssVars.dark.primary]).toEqual([accent.light, accent.dark]);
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
  const materials = (file: ThemeFile, mode: "light" | "dark", contrastHigh = false) => {
    const { layers } = resolveTheme(file, { builtins: BUILT_INS, contrastHigh });
    return LAYERS.map((layer) => layers[layer].material[mode]);
  };
  test("Shell UI, Apple, and WinUI declare named optical materials per layer", () => {
    expect(LAYERS).toEqual(["base", "content", "chrome", "modal", "float"]);
    expect(materials(SHELL_UI, "light")).toEqual(["none", "none", "mist", "pearl", "pearl"]);
    expect(materials(SHELL_UI, "dark")).toEqual(["none", "none", "pearl", "linen", "linen"]);
    for (const mode of ["light", "dark"] as const) {
      expect(materials(APPLE, mode)).toEqual(["none", "none", "mist", "frosted", "glass"]);
      expect(materials(WINUI, mode)[4]).toBe("acrylic");
    }
  });
  test("a material for one appearance keeps the parent's for the other (decision 0014)", () => {
    const child: ThemeFile = {
      ui: {
        id: "dev.example.pair",
        name: "Pair",
        version: "1.0.0",
        spec: 1,
        kind: "user",
        extends: SHELL_UI.ui.id,
        layers: { chrome: { material: { dark: "mica" } }, float: { material: "glass" } },
      },
      cssVars: {},
    };
    const { layers } = resolveTheme(child, { builtins: BUILT_INS });
    expect(layers.chrome.material).toEqual({ light: "mist", dark: "mica" });
    expect(layers.float.material).toEqual({ light: "glass", dark: "glass" });
    expect(layers.modal.material).toEqual({ light: "pearl", dark: "linen" });
  });
  test("import checks the material of each appearance", () => {
    const messages = (layers: unknown) =>
      validateTheme(
        JSON.stringify({
          ui: {
            id: "dev.example.bad",
            name: "Bad",
            version: "1.0.0",
            spec: 1,
            kind: "user",
            extends: SHELL_UI.ui.id,
            layers,
          },
          cssVars: {},
        }),
        { builtins: BUILT_INS },
      ).errors.map((e) => e.message);
    expect(messages({ chrome: { material: { light: "mist", dark: "pearl" } } })).toEqual([]);
    // Layers carry the page's text, which tinted glass turns unreadable
    expect(messages({ float: { material: TINTED_GLASS } }).join()).toContain("ui.layers.float.material");
    expect(messages({ chrome: { material: { dark: "fog" } } }).join()).toContain("ui.layers.chrome.material.dark");
    expect(messages({ content: { material: { light: "mist" } } }).join()).toContain("content is always opaque");
  });
  test("high contrast turns every translucent layer solid", () => {
    for (const file of [SHELL_UI, WINUI])
      for (const mode of ["light", "dark"] as const)
        expect(materials(file, mode, true)).toEqual(["none", "none", "none", "none", "none"]);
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

describe("unified material registry and routing (decision 0010)", () => {
  const route = (
    preset: MaterialPreset,
    os: string,
    version: string,
    more: Partial<MaterialHost> = {},
    opts: Parameters<typeof resolveMaterialPath>[2] = {},
  ) => resolveMaterialPath(preset, { os, version, idiom: "desktop", shaders: true, ...more }, opts);

  test("the system comes first, and the WGSL shader where the system has none", () => {
    for (const name of MATERIAL_PRESETS) {
      for (const [os, version] of [
        ["ios", "26.0"],
        ["android", "33"],
      ] as const)
        expect(route(name, os, version)).toBe("native");
      expect(route(name, "macos", "26.1", {}, { systemMaterial: true })).toBe("native");
      expect(route(name, "windows", "11.0")).toBe("shader");
    }
    // A macOS window drops the color of a glass tint, so a face without a system material is ui's own (decision 0014)
    for (const name of DERIVED_MATERIALS) {
      expect(route(name, "macos", "26.1")).toBe("shader");
      expect(route(name, "macos", "26.1", {}, { allowShader: false })).toBe("css");
      expect(route(name, "macos", "26.1", {}, { backend: "native" })).toBe("native");
    }
    for (const name of BASE_MATERIALS) expect(route(name, "macos", "26.1")).toBe("native");
    // A system material needs no Liquid Glass, so an older system still draws it
    expect(route("frosted", "macos", "15.0")).toBe("shader");
    expect(route("frosted", "macos", "15.0", {}, { systemMaterial: true })).toBe("native");
    for (const [os, version] of [
      ["macos", "26.1"],
      ["ios", "26.0"],
      ["android", "33"],
    ] as const)
      expect(route("glass", os, version, {}, { allowShader: false, hostKind: "popup" })).toBe("native");
    // A theme can put the shader first
    const spec = { ...MATERIAL_REGISTRY.glass, preferShader: true };
    expect(route("glass", "macos", "26.1", {}, { spec })).toBe("shader");
    // Without a shader every derived material is native: its system material, or tinted glass where there is none
    for (const name of DERIVED_MATERIALS) {
      expect(MATERIAL_REGISTRY[name].nativeGlass).toBe("regular");
      for (const [os, version] of [
        ["macos", "26.1"],
        ["ios", "26.0"],
      ] as const)
        expect(route(name, os, version, {}, { allowShader: false, hostKind: "popup" })).toBe("native");
    }
    // Popup host disallows WGSL shader, routing to native Windows popup blur (`windows.backdrop`)
    expect(route("acrylic", "windows", "11.0", {}, { allowShader: false, hostKind: "popup" })).toBe("native");
    // View host without shaders degrades to pure CSS on Windows
    expect(route("acrylic", "windows", "11.0", {}, { allowShader: false, hostKind: "view" })).toBe("css");
  });
  test("glass uses the WGSL shader on older OSes, Windows, Linux and Web", () => {
    expect([route("glass", "windows", "10.0"), route("glass", "linux", "6.12"), route("glass", "web", "0.0")]).toEqual([
      "shader",
      "shader",
      "shader",
    ]);
    expect([route("glass", "macos", "15.4"), route("glass", "ios", "18.2"), route("glass", "android", "31")]).toEqual([
      "shader",
      "shader",
      "shader",
    ]);
  });
  test("explicit backend overrides route predictably and degrade gracefully when unsupported", () => {
    expect(route("glass", "macos", "26.1", {}, { backend: "shader" })).toBe("shader");
    expect(route("glass", "macos", "26.1", {}, { backend: "css" })).toBe("css");
    expect(route("glass", "macos", "26.1", {}, { backend: "solid" })).toBe("solid");
    expect(route("glass", "windows", "11.0", {}, { backend: "native" })).toBe("css");
    expect(route("glass", "linux", "6.12", { shaders: false }, { backend: "shader" })).toBe("solid");
  });
  test("without shaders it falls back to CSS blur where supported, otherwise solid", () => {
    expect(route("glass", "web", "0.0", { shaders: false })).toBe("css");
    expect(route("glass", "windows", "10.0", { shaders: false })).toBe("css");
    expect(route("glass", "linux", "6.12", { shaders: false })).toBe("solid");
    expect(route("glass", "android", "30", { shaders: false })).toBe("solid");
  });
  test("terminals and high contrast always force solid", () => {
    expect(route("glass", "linux", "6.12", { idiom: "terminal" }, { backend: "shader" })).toBe("solid");
    expect(route("glass", "macos", "26.1", { contrastHigh: true }, { backend: "native" })).toBe("solid");
  });
  test("material registry defines every preset, intensity tiers, and supports per-theme ui.controls.materials overrides", () => {
    expect(IOS_BLUR_FULL_RADIUS).toBe(30);
    expect(DEFAULT_LAYER_MATERIAL).toEqual({
      base: "mica",
      content: "glass",
      chrome: "mist",
      modal: "frosted",
      float: "glass",
    });
    expect([...MATERIAL_PRESETS]).toEqual([...BASE_MATERIALS, ...DERIVED_MATERIALS, TINTED_GLASS]);
    expect([...BASE_MATERIALS]).toEqual(["glass-clear", "glass"]);
    expect([...DERIVED_MATERIALS]).toEqual(["mist", "linen", "frosted", "pearl", "acrylic", "mica"]);
    expect([...GLASS_STYLES]).toEqual(["crystal", "lens", "glaze"]);
    expect(MATERIAL_REGISTRY[TINTED_GLASS]).toEqual(glassStyleSpec(DEFAULT_GLASS_STYLE));
    expect([...MATERIAL_INTENSITIES]).toEqual(["ultraThin", "thin", "regular", "thick"]);
    expect(Object.keys(MATERIAL_REGISTRY).toSorted()).toEqual([...MATERIAL_PRESETS].toSorted());
    expect(MATERIAL_REGISTRY["glass-clear"].iosMaterial).toBe("ultraThin");
    expect(MATERIAL_REGISTRY["glass-clear"].bevel).toBeGreaterThan(0);
    expect(MATERIAL_REGISTRY["glass-clear"].dispersion).toBeGreaterThan(0);
    expect(MATERIAL_REGISTRY["glass-clear"].rimShine).toBeGreaterThan(0.4);
    expect(MATERIAL_REGISTRY.glass.refract).toBeGreaterThan(0);
    expect(MATERIAL_REGISTRY.acrylic.refract).toBe(0);
    expect(MATERIAL_REGISTRY.acrylic.dispersion).toBe(0);
    expect(MATERIAL_REGISTRY.acrylic.noise).toBeGreaterThan(0);
    expect(MATERIAL_REGISTRY.acrylic.luminosity).toBeGreaterThan(0);
    expect(MATERIAL_REGISTRY.mica.blur).toBeGreaterThan(30);
    expect(MATERIAL_REGISTRY.mist.iosMaterial).toBe("thin");

    // Unified MaterialProp normalization & per-instance optics override
    expect(normalizeMaterialProp(false, "glass")).toEqual({ preset: "none" });
    expect(normalizeMaterialProp(true, "acrylic")).toEqual({ preset: "acrylic" });
    // A theme without a float material keeps `true` and kind-less options solid; naming a material still draws it
    expect(normalizeMaterialProp(true, "none")).toEqual({ preset: "none" });
    expect(normalizeMaterialProp({ blur: 2 }, "none")).toEqual({ preset: "none" });
    expect(normalizeMaterialProp("glass", "none")).toEqual({ preset: "glass" });
    // The preferred base material takes the place of `glass`; a derived material keeps its name and changes underneath
    expect(normalizeMaterialProp(undefined, "glass", "glass-clear")).toEqual({ preset: "glass-clear" });
    expect(normalizeMaterialProp("glass", "none", "glass-clear")).toEqual({ preset: "glass-clear" });
    expect(normalizeMaterialProp("glass-clear", "glass", "glass")).toEqual({ preset: "glass-clear" });
    for (const name of DERIVED_MATERIALS)
      expect(normalizeMaterialProp(name, "none", "glass-clear")).toEqual({ preset: name });
    expect(normalizeMaterialProp({ kind: "glass-clear", intensity: "thin", blur: 2, refract: 10 }, "none")).toEqual({
      preset: "glass-clear",
      intensity: "thin",
      tint: undefined,
      backend: undefined,
      optics: { blur: 2, refract: 10 },
    });

    const customOptics = applyMaterialOptics(MATERIAL_REGISTRY["glass-clear"], {
      blur: 2,
      refract: 10,
      tintScale: 0.3,
    });
    expect([customOptics.blur, customOptics.refract, customOptics.tintScale]).toEqual([2, 10, 0.3]);

    // Normalized 0..1 intensity tiers & Apple dual-exponential curves:
    // - clear drives blur exponentially (1.35 -> 2.35 -> 15.20) while keeping tintScale & rimShine constant
    // - regular drives blur (2.4 -> 4.50 -> 18.71) + progressive face transfer opacity
    const base = MATERIAL_REGISTRY["glass-clear"];
    const minK = resolveMaterialIntensity("glass-clear", base, 0);
    const ultra = resolveMaterialIntensity("glass-clear", base, "ultraThin");
    const thin = resolveMaterialIntensity("glass-clear", base, "thin");
    const reg = resolveMaterialIntensity("glass-clear", base, "regular");
    const thick = resolveMaterialIntensity("glass-clear", base, "thick");
    const maxK = resolveMaterialIntensity("glass-clear", base, 1);
    expect(minK.blur).toBeLessThan(ultra.blur);
    expect(ultra.blur).toBeLessThan(thin.blur);
    expect(thin.blur).toBeLessThan(reg.blur);
    expect(reg.blur).toBeLessThan(thick.blur);
    expect(thick.blur).toBeLessThan(maxK.blur);
    expect(maxK.blur).toBeCloseTo(15.2, 1);
    expect(maxK.tintScale).toBe(base.tintScale);
    expect(maxK.rimShine).toBe(base.rimShine);
    expect(maxK.refract).toBeLessThan(reg.refract);
    expect(maxK.dispersion).toBe(0);
    // `glass-clear` peaks at the midpoint; every other preset is a single Gaussian
    expect(resolveBlurKernel("glass-clear", 2.35)).toEqual({
      sharpSigma: 0.4,
      sharpWeight: 0.4,
      wideSigma: 2.397,
    });
    // `glass` diffuses backdrop color far beyond its nominal blur, so a vivid shape tints the face around it
    expect(resolveBlurKernel("glass", 7).wideSigma).toBeCloseTo(15.4, 2);
    // Toward 0% the sharp core of `glass` takes over while the diffuse layer keeps its reach; 100% is a single Gaussian
    expect(resolveBlurKernel("glass", 2.4, 0)).toEqual({ sharpSigma: 0.26, sharpWeight: 0.86, wideSigma: 15 });
    expect(resolveBlurKernel("glass", 18.71, 1)).toEqual({ sharpSigma: 0.4, sharpWeight: 0, wideSigma: 12.536 });
    expect(resolveBlurKernel("glass-clear", 15.2, 1)).toEqual({ sharpSigma: 0.4, sharpWeight: 0, wideSigma: 13.68 });
    expect(resolveBlurKernel("glass-clear", 1.35, 0).sharpWeight).toBe(0);
    expect(resolveBlurKernel("frosted", 18).sharpWeight).toBe(0);
    expect(liquidGlassBlur("clear", 0)).toBeCloseTo(1.35, 2);
    expect(liquidGlassBlur("clear", 0.5)).toBeCloseTo(2.35, 1);
    expect(liquidGlassBlur("clear", 1)).toBeCloseTo(15.2, 1);
    expect(liquidGlassBlur("regular", 0)).toBeCloseTo(2.4, 2);
    expect(liquidGlassBlur("regular", 0.5)).toBeCloseTo(7, 1);
    expect(liquidGlassBlur("regular", 1)).toBeCloseTo(18.71, 1);
    expect(ultra.iosMaterial).toBe("ultraThin");
    expect(thin.iosMaterial).toBe("thin");
    expect(thick.iosMaterial).toBe("thick");
    expect(resolveCssBlurRadius(0)).toBe(0);
    expect(resolveCssBlurRadius(1.35)).toBe(0.01);
    expect(resolveCssBlurRadius(2.4)).toBe(0.2);
    expect(resolveCssBlurRadius(7)).toBeCloseTo(4.32, 2);
    expect(resolveCssBlurRadius(20)).toBeCloseTo(17.6, 1);

    // Apple luminance/chroma face-transfer model distinguishes clear vs light/dark regular & specialty presets
    const clearDark = resolveGlassTransfer("glass-clear", true, 1);
    const clearLight = resolveGlassTransfer("glass-clear", false, 0);
    const clearLight50 = resolveGlassTransfer("glass-clear", false, 0.5);
    const clearLight1 = resolveGlassTransfer("glass-clear", false, 1);
    expect(clearDark.enabled).toBe(true);
    expect(clearDark.transmittance).toBe(0.845);
    expect(clearDark.glintFaceGain).toBe(3.58);
    expect(clearDark.emissionRgb).toEqual([0.163, 0.163, 0.163]);
    // Native corners lose their diagonal glint by 100%; only the even hairline stays
    expect(clearDark.glintDirection).toBe(0.2);
    expect(clearLight50.glintDirection).toBe(1);
    // Toward 0% native clear glass is slightly lighter over black, and its refracted fold turns tighter around corners
    expect(clearLight.emissionRgb).toEqual([0.148, 0.148, 0.148]);
    expect(clearLight.fold).toBeLessThan(1);
    expect(clearLight50.fold).toBe(1);
    expect(clearLight50.transmittance).toBeCloseTo(0.875, 2);
    expect(clearLight1.transmittance).toBe(0.75);
    const regDark0 = resolveGlassTransfer("glass", true, 0);
    const regDark50 = resolveGlassTransfer("glass", true, 0.5);
    const regDark1 = resolveGlassTransfer("glass", true, 1);
    expect(regDark0.emissionRgb[0]).toBeGreaterThan(0.16);
    expect(regDark0.emissionRgb[0]).toBe(regDark0.emissionRgb[1]);
    expect(regDark0.emissionRgb[1]).toBe(regDark0.emissionRgb[2]);
    expect(regDark50.emissionRgb[0]).toBeGreaterThan(regDark1.emissionRgb[0]);
    expect(regDark50.emissionRgb[0]).toBe(regDark50.emissionRgb[1]);
    expect(regDark50.emissionRgb[1]).toBe(regDark50.emissionRgb[2]);
    const regLight50 = resolveGlassTransfer("glass", false, 0.5);
    expect(regLight50.emissionRgb[0]).toBe(regLight50.emissionRgb[1]);
    expect(regLight50.emissionRgb[1]).toBe(regLight50.emissionRgb[2]);
    expect(clearDark.emissionRgb[0]).toBe(clearDark.emissionRgb[1]);
    expect(clearDark.emissionRgb[1]).toBe(clearDark.emissionRgb[2]);
    expect(regDark1.emissionRgb[0]).toBeLessThan(regDark0.emissionRgb[0]);
    // `glass` at 50% is denser than both ends in luminance yet richer in chroma (native capture fit)
    expect(regDark50.transmittance).toBeLessThan(regDark0.transmittance);
    expect(regDark50.chromaGain).toBeGreaterThan(regDark0.chromaGain);
    expect(regDark1.transmittance).toBeGreaterThan(regDark50.transmittance);
    expect(regDark1.transmittance).toBeLessThan(regDark0.transmittance);
    expect(regLight50.emissionRgb[0] + regLight50.transmittance).toBeCloseTo(0.985, 2);
    // Its light edge is a bright hairline at every intensity, so the dark contour is off
    expect(regLight50.contourStrength).toBe(0);
    const regLight1 = resolveGlassTransfer("glass", false, 1);
    expect(regLight1.contourStrength).toBe(0);
    expect(resolveGlassTransfer("frosted", false, 1).contourStrength).toBe(0);
    // At 100% the light veil is the whitest and lets the least backdrop luminance through
    expect(regLight1.emissionRgb[0]).toBeGreaterThan(regLight50.emissionRgb[0]);
    expect(regLight1.transmittance).toBeLessThan(regLight50.transmittance);
    expect(regLight50.chromaGain).toBeGreaterThan(regLight50.transmittance);
    // `glass` keeps one structure across the slider and only its fitted values move
    const regLight0 = resolveGlassTransfer("glass", false, 0);
    expect([regLight0.dense, regDark0.dense, regLight1.dense, regDark1.dense]).toEqual([1, 1, 1, 1]);
    expect(regLight0.contourStrength).toBe(0);
    expect(regLight0.transmittance).toBeGreaterThan(regLight50.transmittance);
    // Hue-preserving overflow and the undisplaced diffuse layer belong to measured `glass` only
    expect([regLight50.dense, regDark50.dense]).toEqual([1, 1]);
    for (const preset of ["glass-clear", "mist", "frosted"] as const)
      expect(resolveGlassTransfer(preset, false, 0.5).dense).toBe(0);
    expect(regDark1.chromaGain).toBeLessThan(regDark50.chromaGain);
    expect(regDark1.contourStrength).toBeGreaterThan(regDark50.contourStrength);
    expect(regDark50.contourStrength).toBeGreaterThan(regDark0.contourStrength);

    const custom: ThemeFile = {
      ui: {
        id: "dev.example.custom-material",
        name: "Custom Material",
        version: "1.0.0",
        spec: 1,
        kind: "user",
        extends: SHELL_UI.ui.id,
        controls: {
          materials: {
            frosted: { blur: 28, tintScale: 0.9 },
            acrylic: { noise: 0.03 },
          },
        },
      },
      cssVars: {},
    };
    const resolved = resolveTheme(custom, { builtins: BUILT_INS });
    expect(resolved.controls.materials?.frosted).toEqual({ blur: 28, tintScale: 0.9 });
    expect(resolved.controls.materials?.acrylic).toEqual({ noise: 0.03 });
  });
  test("every material follows the intensity, and a derived one gets steadily denser and blurrier (decision 0013)", () => {
    const steps = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
    const drawn = (preset: BaseMaterial | DerivedMaterial, dark: boolean, intensity: number) => {
      const spec = resolveMaterialIntensity(preset, MATERIAL_REGISTRY[preset], intensity);
      return { spec, transfer: resolveGlassTransfer(preset, dark, intensity) };
    };
    for (const dark of [false, true])
      for (const preset of [...BASE_MATERIALS, ...DERIVED_MATERIALS]) {
        const at = steps.map((step) => drawn(preset, dark, step));
        for (const [i, now] of at.entries()) {
          const next = at[i + 1];
          if (!next) continue;
          expect(next).not.toEqual(now);
          if (isBaseMaterial(preset)) continue;
          expect(next.transfer.transmittance).toBeLessThanOrEqual(now.transfer.transmittance);
          expect(next.spec.blur).toBeGreaterThanOrEqual(now.spec.blur);
        }
      }
  });
  test("a derived material is clearer on glass-clear than on glass at every intensity", () => {
    for (const name of DERIVED_MATERIALS)
      for (const intensity of [0, 0.25, 0.5, 0.75, 1]) {
        const [clear, regular] = BASE_MATERIALS.map((base) => ({
          opacity: 1 - resolveGlassTransfer(name, false, intensity, base).transmittance,
          blur: resolveMaterialIntensity(name, MATERIAL_REGISTRY[name], intensity, base).blur,
        }));
        expect(clear!.opacity).toBeLessThan(regular!.opacity);
        expect(clear!.blur).toBeLessThanOrEqual(regular!.blur);
      }
  });
  test("a derived material uses one macOS system material in both appearances (decision 0014)", () => {
    for (const name of DERIVED_MATERIALS) {
      const { light, dark } = DERIVED_MATERIAL_RECIPES[name].face!;
      const [inLight, inDark] = [light, dark].map((face) => face.system?.macos ?? face.macosFill?.material);
      if (inLight && inDark) expect(inDark).toBe(inLight);
    }
  });
  test("every derived face is a neutral gray", () => {
    for (const name of DERIVED_MATERIALS)
      for (const mode of ["light", "dark"] as const) {
        const { transfer, cssFill, nativeTint, clearTint } = DERIVED_MATERIAL_RECIPES[name].face![mode];
        expect(new Set(transfer.emissionRgb).size).toBe(1);
        for (const value of [cssFill, nativeTint, clearTint]) expect(toOklch(color(value)).c).toBeCloseTo(0, 4);
      }
  });
  test("a derived material is its recipe on top of glass at 50% intensity", () => {
    for (const name of DERIVED_MATERIALS) {
      const { spec, face } = DERIVED_MATERIAL_RECIPES[name];
      expect(MATERIAL_REGISTRY[name]).toEqual({ ...MATERIAL_REGISTRY.glass, ...spec });
      expect(resolveMaterialIntensity(name, MATERIAL_REGISTRY[name], "regular").blur).toBeCloseTo(spec.blur!, 5);
      for (const mode of ["light", "dark"] as const) {
        const { transfer } = face![mode];
        const drawn = resolveGlassTransfer(name, mode === "dark", "regular");
        expect(drawn.transmittance).toBeCloseTo(transfer.transmittance, 5);
        expect(drawn.chromaGain).toBeCloseTo(transfer.chromaGain, 5);
        for (const [i, value] of transfer.emissionRgb.entries()) expect(drawn.emissionRgb[i]).toBeCloseTo(value, 5);
      }
    }
    expect(glassVeil(0.5)).toBe(1);
  });
  test("WGSL and CSS draw one tone per derived material, and text on it stays readable at every intensity, on both bases", () => {
    // Faces blend in sRGB, while `Rgba` holds linear light
    const encode = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
    const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const linear = ([r, g, b]: readonly number[]) => ({ r: decode(r!), g: decode(g!), b: decode(b!), a: 1 });
    const { cssVars } = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
    const cases = BASE_MATERIALS.flatMap((base) => [0, 0.25, 0.5, 0.75, 1].map((intensity) => ({ base, intensity })));
    for (const mode of ["light", "dark"] as const)
      for (const { base, intensity } of cases) {
        const y = mode === "light" ? 0.93 : 0.045;
        const colors = evaluateColors(cssVars.theme, cssVars[mode]);
        const faces = DERIVED_MATERIALS.map((name) => {
          const transfer = resolveGlassTransfer(name, mode === "dark", intensity, base);
          const { cssFill } = DERIVED_MATERIAL_RECIPES[name].face![mode];
          const alpha = Math.min(1, color(cssFill).a * glassVeil(intensity, base));
          const through = transfer.transmittance * (y + transfer.lumaLift * y * (1 - y));
          const fill = color(cssFill);
          return {
            name,
            shader: transfer.emissionRgb.map((e) => e + through),
            css: [fill.r, fill.g, fill.b].map((v) => encode(v) * alpha + y * (1 - alpha)),
          };
        });
        for (const face of faces) {
          // The fill may sit slightly under the shader, because the CSS sheen drawn over it adds light
          for (const [channel, value] of face.shader.entries())
            expect(Math.abs(value - face.css[channel]!)).toBeLessThan(0.025);
          const readable = (token: string) => contrast(colors.get(token)!, linear(face.shader));
          expect(readable("foreground")).toBeGreaterThanOrEqual(4.5);
          expect(readable("muted-foreground")).toBeGreaterThanOrEqual(4.5);
        }
      }
  });
  test("tinted glass is dark on a light page, light on a dark one, and keeps its label readable (decision 0015)", () => {
    const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const linear = ([r, g, b]: readonly number[]) => ({ r: decode(r!), g: decode(g!), b: decode(b!), a: 1 });
    const page = { light: 0.963, dark: 0.045 };
    const accents = [
      undefined,
      { light: "#4D6BFE", dark: "#7B93FF" },
      { light: "#0284C7", dark: "#38BDF8" },
      { light: "#B07206", dark: "#F2B43C" },
    ];
    for (const accent of accents) {
      const { cssVars } = resolveTheme(SHELL_UI, { builtins: BUILT_INS, accent });
      for (const mode of ["light", "dark"] as const) {
        const colors = evaluateColors(cssVars.theme, cssVars[mode]);
        const rgb = (name: string) => encodeSrgb(colors.get(name)!);
        const faces = [
          { tint: undefined, label: "background" },
          { tint: rgb("primary"), label: "primary-foreground" },
          { tint: rgb("destructive"), label: "destructive-foreground" },
        ];
        for (const style of GLASS_STYLES)
          for (const { tint, label } of faces) {
            const stain = resolveGlassStain(style, mode === "dark", tint);
            const deep = 0.2126 * stain.tone[0] + 0.7152 * stain.tone[1] + 0.0722 * stain.tone[2] < 0.42;
            expect(stain.mode).toBe(mode === "light" ? "filter" : deep ? "shade" : "screen");
            const transfer = resolveTintedTransfer(style, stain);
            expect(transfer.transmittance).toBeGreaterThanOrEqual(0.05);
            const fill = color(resolveTintedFill(transfer));
            // The page, then black and white, between which every gray backdrop lies
            for (const backdrop of [page[mode], 0, 1]) {
              const css = encodeSrgb(fill).map((v) => v * fill.a + backdrop * (1 - fill.a));
              expect(contrast(colors.get(label)!, linear(css))).toBeGreaterThanOrEqual(4.5);
            }
          }
      }
    }
  });
  test("tinted glass never takes a system material, whose brightness is the page's", () => {
    expect(isTintedGlass(TINTED_GLASS)).toBe(true);
    for (const os of ["macos", "ios", "windows"] as const)
      for (const hostKind of ["view", "popup"] as const) {
        const host: MaterialHost = { os, version: "15.0", idiom: "desktop", shaders: true };
        expect(["shader", "css"]).toContain(resolveMaterialPath(TINTED_GLASS, host, { hostKind }));
        expect(resolveMaterialPath(TINTED_GLASS, host, { hostKind, backend: "native" })).toBe("css");
      }
  });
  test("platform backdrop, pure CSS blur + Apple maskImage, and 5-band progressive blur behave deterministically", () => {
    // Pure CSS backdropFilter uses exact preset blur on every OS; iOS/macOS pair it with a solid-alpha OKLCH maskImage
    expect(resolveCssBackdropFilter("ios", MATERIAL_REGISTRY["glass-clear"], 1.06)).toBe(
      `blur(${resolveCssBlurRadius(MATERIAL_REGISTRY["glass-clear"].blur)}px) saturate(106%)`,
    );
    expect(resolveCssBackdropFilter("ios", MATERIAL_REGISTRY.frosted, 1.06)).toBe(
      `blur(${resolveCssBlurRadius(MATERIAL_REGISTRY.frosted.blur)}px) saturate(106%)`,
    );
    expect(resolveCssMaterialStyle("ios", MATERIAL_REGISTRY.frosted, false).maskImage).toBe(
      "linear-gradient(oklch(0 0 0), oklch(0 0 0))",
    );
    expect(resolveCssMaterialStyle("windows", MATERIAL_REGISTRY.frosted, false).maskImage).toBeUndefined();
    // Toward 0% the blur layers of glass fade out, because AppKit cannot blur by less than its downsampled backdrop
    const clearSpec = MATERIAL_REGISTRY["glass-clear"];
    expect(resolveCssMaterialStyle("macos", clearSpec, false, 0).maskImage).toContain("/ 0.25)");
    expect(resolveCssMaterialStyle("macos", clearSpec, false, 0.5).maskImage).toBe(
      "linear-gradient(oklch(0 0 0), oklch(0 0 0))",
    );
    const glassSpec = MATERIAL_REGISTRY.glass;
    expect(resolveCssMaterialStyle("macos", glassSpec, false, 0, 1).coreMaskImage).toContain("/ 0.5)");
    expect(resolveCssMaterialStyle("macos", glassSpec, false, 0.5, 1).coreMaskImage).toBe(
      "linear-gradient(oklch(0 0 0), oklch(0 0 0))",
    );
    expect(resolvePlatformBackdrop("ios", MATERIAL_REGISTRY["glass-clear"], "popup", "menu")).toEqual({
      ios: { backdropMaterial: "ultraThin" },
    });
    expect(resolvePlatformBackdrop("ios", MATERIAL_REGISTRY.mist, "view", "header")).toEqual({
      ios: { backdropMaterial: "thin" },
    });
    // The system material a derived face copies wins over the one of the slot
    const { system } = DERIVED_MATERIAL_RECIPES.frosted.face!.light;
    expect(resolvePlatformBackdrop("macos", MATERIAL_REGISTRY.frosted, "view", "sheet", system)).toEqual({
      macos: { backdrop: { material: "titlebar", blending: "withinWindow" } },
    });

    // ProgressiveBlur generates 5 doubling-radius bands fading toward the declared edge in OKLCH
    const topBands = resolveProgressiveBlurLayers("top", 20);
    expect(topBands).toHaveLength(PROGRESSIVE_BLUR_LAYERS);
    expect(topBands.map((b) => b.blur)).toEqual([1.25, 2.5, 5, 10, 20]);
    expect(topBands[0]?.maskImage).toBe("linear-gradient(to top, oklch(0 0 0 / 0) 0%, oklch(0 0 0) 20%)");
    expect(topBands[4]?.maskImage).toBe("linear-gradient(to top, oklch(0 0 0 / 0) 80%, oklch(0 0 0) 100%)");
    const bottomBands = resolveProgressiveBlurLayers("bottom", 16);
    expect(bottomBands[0]?.maskImage).toContain("to bottom");
    expect(bottomBands[4]?.blur).toBe(16);

    // Edge fade masks generate OKLCH linear gradients along horizontal/vertical axes
    expect(resolveEdgeFadeMask()).toBe(
      "linear-gradient(90deg, oklch(0 0 0 / 0) 0%, oklch(0 0 0) 10%, oklch(0 0 0) calc(100% - 10%), oklch(0 0 0 / 0) 100%)",
    );
    expect(resolveEdgeFadeMask({ axis: "vertical", edges: "end", size: "24px" })).toBe(
      "linear-gradient(180deg, oklch(0 0 0) 0%, oklch(0 0 0) calc(100% - 24px), oklch(0 0 0 / 0) 100%)",
    );

    // macOS popups and sidebar/titlebar use behindWindow + active; in-window panels use withinWindow
    expect(resolveCssBackdropFilter("macos", MATERIAL_REGISTRY.glass, 1.65)).toBe(
      `blur(${resolveCssBlurRadius(MATERIAL_REGISTRY.glass.blur)}px) saturate(165%)`,
    );
    expect(resolveCssBackdropFilter("macos", MATERIAL_REGISTRY.glass, 1.45, 1.1)).toBe(
      `blur(${resolveCssBlurRadius(MATERIAL_REGISTRY.glass.blur)}px) brightness(1.1) saturate(145%)`,
    );
    expect(resolveCssBackdropFilter("macos", { ...MATERIAL_REGISTRY.glass, dim: 0.86 }, 1.35)).toBe(
      `blur(${resolveCssBlurRadius(MATERIAL_REGISTRY.glass.blur)}px) brightness(0.86) saturate(135%)`,
    );
    // Dense `glass` stacks a small blur over a translucent wide one; hosts without the mask layer keep the single blur.
    const midGlass = resolveMaterialIntensity("glass", MATERIAL_REGISTRY.glass, 0.5);
    const denseCss = resolveCssMaterialStyle("macos", midGlass, false, 0.5, 1);
    expect(denseCss.backdropFilter).toStartWith("blur(15.4px) saturate(");
    expect(denseCss.maskImage).toBe("linear-gradient(oklch(0 0 0 / 0.73), oklch(0 0 0 / 0.73))");
    expect(denseCss.coreFilter).toBe("blur(1.6px)");
    expect(resolveCssMaterialStyle("macos", midGlass, false, 0.5).coreFilter).toBeUndefined();
    expect(resolveCssMaterialStyle("windows", midGlass, false, 0.5, 1).backdropFilter).toStartWith("blur(4.322px)");
    const liquidCssDark = resolveCssMaterialStyle("macos", MATERIAL_REGISTRY.glass, true, 0.5);
    expect(liquidCssDark.backdropFilter).toContain("brightness(1.06)");
    expect(liquidCssDark.backgroundImage).toContain("135deg");
    expect(liquidCssDark.rimShadow).toContain("inset 0 1px 0 oklch(1 0 0 / 0.085)");
    expect(liquidCssDark.rimShadow).not.toContain("oklch(0 0 0");
    expect(liquidCssDark.boxShadow).toContain("oklch(");
    expect(resolveCssMaterialStyle("macos", MATERIAL_REGISTRY.glass, false, 0.5).rimShadow).toContain(
      "inset 0 1px 0 oklch(1 0 0 / 0.129)",
    );
    const chromeCssLight = resolveCssMaterialStyle("macos", MATERIAL_REGISTRY.mist, false);
    expect(chromeCssLight.backgroundImage).toContain("180deg");
    expect(chromeCssLight.boxShadow).toContain("inset 0 4px 10px");
    expect(resolvePlatformBackdrop("macos", MATERIAL_REGISTRY.glass, "popup", "menu")).toEqual({
      macos: { backdrop: { material: "menu", blending: "behindWindow", state: "active" } },
    });
    expect(resolvePlatformBackdrop("macos", MATERIAL_REGISTRY.glass, "popup", "tooltip")).toEqual({
      macos: { backdrop: { material: "toolTip", blending: "behindWindow", state: "active" } },
    });
    expect(resolvePlatformBackdrop("macos", MATERIAL_REGISTRY.mist, "view", "sidebar")).toEqual({
      macos: { backdrop: { material: "sidebar", blending: "behindWindow", state: "active" } },
    });
    expect(resolvePlatformBackdrop("macos", MATERIAL_REGISTRY.frosted, "view", "sheet")).toEqual({
      macos: { backdrop: { material: "sheet", blending: "withinWindow" } },
    });
    expect(resolvePlatformBackdrop("macos", MATERIAL_REGISTRY.pearl, "view")).toEqual({
      macos: { backdrop: { material: "headerView", blending: "withinWindow" } },
    });

    // Windows emits blur backdrop only on popup hosts when spec.windowsBlur is true
    expect(resolvePlatformBackdrop("windows", MATERIAL_REGISTRY.acrylic, "popup", "popover")).toEqual({
      windows: { backdrop: { material: "blur" } },
    });
    expect(resolvePlatformBackdrop("windows", MATERIAL_REGISTRY.mica, "popup")).toEqual({});
    expect(resolvePlatformBackdrop("windows", MATERIAL_REGISTRY.frosted, "view", "sheet")).toEqual({});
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
      user({}, { extends: SHELL_UI.ui.id, layers: { chrome: { material: "hologram" as "glass" } } }),
      {
        builtins: BUILT_INS,
      },
    );
    expect(r.errors.some((e) => e.message.includes("hologram"))).toBe(true);
  });
  test("a material on base or content is refused, because those layers are always opaque", () => {
    for (const layer of ["base", "content"] as const) {
      const r = validateTheme(user({}, { extends: SHELL_UI.ui.id, layers: { [layer]: { material: "glass" } } }), {
        builtins: BUILT_INS,
      });
      expect(r.errors.some((e) => e.message.includes(`ui.layers.${layer}.material`))).toBe(true);
    }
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
  test("invalid ui.controls enums, materials ranges, and non-OKLCH face paints are rejected", () => {
    const bad = validateTheme(
      user(
        {},
        {
          extends: SHELL_UI.ui.id,
          controls: {
            menuHighlight: "neon" as "accent",
            materials: {
              frosted: {
                blur: -5,
                darkGain: 3,
                tintScale: 1.5,
                dispersion: 2,
                rimMode: "radial" as "diagonal",
                rimShine: 3,
                noise: 0.5,
                dim: 0,
              },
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
    expect(bad.errors.some((e) => e.message.includes("materials.frosted.blur"))).toBe(true);
    expect(bad.errors.some((e) => e.message.includes("materials.frosted.darkGain"))).toBe(true);
    expect(bad.errors.some((e) => e.message.includes("materials.frosted.tintScale"))).toBe(true);
    expect(bad.errors.some((e) => e.message.includes("materials.frosted.dispersion"))).toBe(true);
    expect(bad.errors.some((e) => e.message.includes("materials.frosted.rimMode"))).toBe(true);
    expect(bad.errors.some((e) => e.message.includes("materials.frosted.rimShine"))).toBe(true);
    expect(bad.errors.some((e) => e.message.includes("materials.frosted.noise"))).toBe(true);
    expect(bad.errors.some((e) => e.message.includes("materials.frosted.dim"))).toBe(true);
    expect(bad.errors.some((e) => e.message.includes("OKLCH"))).toBe(true);
    expect(bad.errors.some((e) => e.check === "references" && e.message.includes("does-not-exist"))).toBe(true);
  });
});
