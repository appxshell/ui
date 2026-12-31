import { describe, expect, test } from "bun:test";

import { BASE_CONTROLS, BASE_CSS_VARS, BASE_LAYERS, BASE_MODES, BASE_MOTION } from "./base";
import { APPLE, BUILT_INS, INK, MATERIAL, SHELL_UI, WINUI } from "./builtins";
import { contrast, flatten, luminance, mix, parseColor, type Rgba, toOklch } from "./color";
import { LAYERS, type LayerSettings, type ThemeFile } from "./format";
import { evaluateColors, type ResolveOptions, resolveTheme } from "./resolve";
import { validateTheme } from "./validate";

const color = (v: string) => parseColor(v)!;

/** The track and the plate of a segment as they look on each layer, and the color of the icon of a toggle on that plate. */
function segmentOnLayers(preset: ThemeFile, mode: "light" | "dark") {
  const { cssVars, controls } = resolveTheme(preset, { builtins: BUILT_INS });
  const fill = (value: string | undefined, fallback: string) =>
    value?.replace(/^token:([\w-]+)$/, "var(--$1)") ?? `var(--${fallback})`;
  const colors = evaluateColors(cssVars.theme, {
    ...cssVars[mode],
    track: fill(controls.faces.segmentedTrack?.[mode]?.background, "muted"),
    plate: fill(controls.faces.segmentedPlate?.[mode]?.background, "card"),
  });
  return ["base", "content", "modal", "float"].map((layer) => {
    const track = flatten(colors.get("track")!, { ...colors.get(`layer-${layer}-bg`)!, a: 1 });
    return { track, plate: flatten(colors.get("plate")!, track), ink: colors.get("primary-ink")! };
  });
}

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
    expect([s.fieldEdge, a.fieldEdge, w.fieldEdge, m.fieldEdge]).toEqual(["box", "box", "bevel-underline", "box"]);
    expect([s.listSelectedMark, a.listSelectedMark, w.listSelectedMark, m.listSelectedMark]).toEqual([
      "tint",
      "tint",
      "bar",
      "tint",
    ]);
    expect(s.segmentedCapsule).toBe("always");
    expect([s.scrollbar, a.scrollbar, w.scrollbar, m.scrollbar]).toEqual(["thin", "system", "system", "system"]);
  });
  test("a theme writes one radius and its panels follow, from the control height where buttons are capsules", () => {
    const half = "calc(var(--control-md) / 2 - var(--space-popup))";
    const radii = (file: ThemeFile, touch: boolean) => {
      const { theme } = resolveTheme(file, { builtins: BUILT_INS, touch }).cssVars;
      return [theme.radius, theme["radius-container"], theme["radius-modal"]];
    };
    const panel = "calc(var(--radius) + var(--space-popup))";
    const same = "var(--radius-container)";
    for (const touch of [false, true]) {
      expect(radii(SHELL_UI, touch)).toEqual([half, panel, same]);
      expect(radii(WINUI, touch)).toEqual(["4px", panel, same]);
      expect(radii(MATERIAL, touch)).toEqual([half, panel, "28px"]);
    }
    expect(radii(APPLE, false)).toEqual(["8px", panel, "16px"]);
    expect(radii(APPLE, true)).toEqual([half, panel, same]);
  });
  test("a built-in theme writes a size only where it differs from what it would get without it", () => {
    const sizings = [{}, { touch: true }, { compact: true }];
    const sizes = (file: ThemeFile) =>
      JSON.stringify(sizings.map((s) => resolveTheme(file, { builtins: BUILT_INS, ...s }).cssVars.theme));
    const repeated = BUILT_INS.flatMap((theme) => {
      const sections = (file: ThemeFile) => [
        file.cssVars.theme,
        file.ui.modes?.["input-touch"]?.theme,
        file.ui.modes?.["density-compact"]?.theme,
      ];
      return sections(theme).flatMap((section, i) =>
        Object.keys(section ?? {})
          .filter((name) => name !== "radius")
          .filter((name) => {
            const without = structuredClone(theme);
            delete sections(without)[i]![name];
            return sizes(without) === sizes(theme);
          })
          .map((name) => `${theme.ui.id}: ${name}`),
      );
    });
    expect(repeated).toEqual([]);
  });
  test("Shell UI's slider thumb, radio and checkbox are one size", () => {
    const { slider, choice } = resolveTheme(SHELL_UI, { builtins: BUILT_INS }).controls;
    for (const tier of ["pointer", "touch"] as const) {
      const radio = choice.radioOuter[tier];
      expect(slider.sizes[tier]).toMatchObject({ thumbW: radio, thumbH: radio });
      expect(choice.checkboxBox[tier]).toBe(radio);
    }
  });

  test("Shell UI's dark page has darker bars and lighter cards and overlays, and its own precision motion", () => {
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
    const dark = evaluateColors(r.cssVars.theme, r.cssVars.dark);
    // Bars and overlays are translucent, so each is judged as it looks on the page.
    const lum = (layer: string) => luminance(flatten(dark.get(`layer-${layer}-bg`)!, dark.get("background")!));
    expect(lum("chrome")).toBeLessThan(lum("base"));
    for (const layer of ["content", "modal", "float"]) expect(lum(layer)).toBeGreaterThan(lum("base"));
    expect(r.motion.enter).toBe("cubic-bezier(0.23, 1, 0.32, 1)");
    expect(r.adjustments).toEqual([]);
  });

  test("in high contrast the line of an empty checkbox, radio or switch is 3:1 on every surface", () => {
    for (const file of [SHELL_UI, APPLE, WINUI, MATERIAL]) {
      const r = resolveTheme(file, { builtins: BUILT_INS, contrastHigh: true });
      for (const mode of ["light", "dark"] as const) {
        const colors = evaluateColors(r.cssVars.theme, r.cssVars[mode]);
        const page = colors.get("background")!;
        for (const name of ["background", "chrome", "card", "popover"]) {
          const surface = flatten(colors.get(name)!, page);
          expect(contrast(flatten(colors.get("input")!, surface), surface)).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  test("a press feels the same in every theme: the control grows a little, on a spring", () => {
    for (const file of [SHELL_UI, APPLE, WINUI, MATERIAL]) {
      const r = resolveTheme(file, { builtins: BUILT_INS });
      expect(r.cssVars.theme["press-scale"]).toBe(1.04);
      expect(r.motion.press).toBe("spring(600, 24)");
    }
  });
  test("Shell UI dark mode preserves physical lighting: raised knobs & plates stay brighter than tracks", () => {
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
    const dark = evaluateColors(r.cssVars.theme, r.cssVars.dark);
    // Neutral fills are translucent, so each is judged as it looks on a card.
    const card = dark.get("card")!;
    const onCard = (c: Rgba) => toOklch(flatten(c, card)).l;
    const L = (v: string) => onCard(parseColor(v)!);
    // Neutral fills separate from the card they lie on
    const cardL = toOklch(card).l;
    expect(onCard(dark.get("muted")!) - cardL).toBeGreaterThanOrEqual(0.06);
    expect(onCard(dark.get("border")!) - cardL).toBeGreaterThanOrEqual(0.09);
    expect(onCard(dark.get("accent")!) - onCard(dark.get("secondary")!)).toBeGreaterThanOrEqual(0.04);
    // The knob of a switch or slider is clearly brighter than its groove and the card
    const knob = L(r.controls.faces.knob!.dark!.background!);
    expect(knob).toBeGreaterThan(onCard(dark.get("groove")!) + 0.4);
    expect(knob).toBeGreaterThan(cardL + 0.6);
    // The plate of the chosen segment is brighter than its track
    expect(onCard(dark.get("selection")!)).toBeGreaterThan(onCard(dark.get("field")!) + 0.05);
  });
  test("a theme changes one value of the knob and keeps the others; bad faces are reported", () => {
    const parent = resolveTheme(SHELL_UI, { builtins: BUILT_INS }).controls.faces;
    const child = {
      ui: {
        ...SHELL_UI.ui,
        id: "child",
        extends: SHELL_UI.ui.id,
        controls: { faces: { knob: { light: { background: "oklch(0.98 0 0)" } } } },
      },
      cssVars: {},
    } satisfies ThemeFile;
    const faces = resolveTheme(child, { builtins: BUILT_INS }).controls.faces;
    expect(faces.knob!.light).toEqual({ ...parent.knob!.light, background: "oklch(0.98 0 0)" });
    expect(faces.knob!.dark).toEqual(parent.knob!.dark);
    expect(faces.primary).toEqual(parent.primary);

    const bad = structuredClone(child) as unknown as { ui: { controls: { faces: unknown } } };
    bad.ui.controls.faces = { knob: { light: { shadow: "0 1px 2px #000" } }, well: { light: {} } };
    const messages = validateTheme(JSON.stringify(bad), { builtins: BUILT_INS }).errors.map((e) => e.message);
    expect(messages.some((m) => m.includes("faces.knob.light"))).toBe(true);
    expect(messages.some((m) => m.includes("faces.well"))).toBe(true);
  });
  test("a built-in theme writes no value that it would inherit anyway", () => {
    type Tree = Record<string, unknown>;
    const isTree = (v: unknown): v is Tree => typeof v === "object" && v !== null && !Array.isArray(v);
    // The file's own card, and presets that are written whole.
    const whole = /^ui\.(id|name|version|spec|kind|license)$|^ui\.motion\.(popupEnter|dialogEnter)\./;
    const repeated = (own: Tree, inherited: Tree[], path: string): string[] =>
      Object.entries(own).flatMap(([key, value]) => {
        const at = path + key;
        const next = inherited.map((t) => t[key]).filter((v) => v !== undefined);
        // A plain value of a nearer parent hides what a farther one writes for light and dark.
        const plain = next.findIndex((v) => !isTree(v));
        if (isTree(value)) {
          return repeated(value, (plain < 0 ? next : next.slice(0, plain)) as Tree[], `${at}.`);
        }
        const from = next[0];
        return from !== undefined && !whole.test(at) && JSON.stringify(from) === JSON.stringify(value) ? [at] : [];
      });
    const base: Tree = {
      ui: { controls: BASE_CONTROLS, layers: BASE_LAYERS, motion: BASE_MOTION, modes: BASE_MODES },
      cssVars: BASE_CSS_VARS,
    };
    for (const file of [INK, SHELL_UI, APPLE, WINUI, MATERIAL]) {
      const parents = file === INK ? [base] : [INK as unknown as Tree, base];
      expect({ theme: file.ui.name, repeated: repeated(file as unknown as Tree, parents, "") }).toEqual({
        theme: file.ui.name,
        repeated: [],
      });
    }
  });
  test("destructive-foreground stays legible independently of primary-foreground", () => {
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
    const dark = evaluateColors(r.cssVars.theme, r.cssVars.dark);
    expect(contrast(dark.get("destructive-foreground")!, dark.get("destructive")!)).toBeGreaterThanOrEqual(3);
    expect(r.cssVars.dark["destructive-foreground"]).not.toBe(r.cssVars.dark["primary-foreground"]);
  });
  test("Shell UI's status colors read as body text on every layer, in both appearances", () => {
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
    for (const mode of ["light", "dark"] as const) {
      const c = evaluateColors(r.cssVars.theme, r.cssVars[mode]);
      for (const status of ["destructive-ink", "info", "success", "warning"]) {
        for (const layer of ["background", "card", "popover"]) {
          expect([mode, status, layer, contrast(c.get(status)!, c.get(layer)!) >= 4.5]).toEqual([
            mode,
            status,
            layer,
            true,
          ]);
        }
        // A soft badge: the status over its own subtle fill, laid on a card as the renderer does, in sRGB.
        const subtle = c.get(`${status.replace("-ink", "")}-subtle`)!;
        const soft = mix({ ...subtle, a: 1 }, c.get("card")!, subtle.a, "srgb");
        expect([mode, status, "soft", contrast(c.get(status)!, soft) >= 4.5]).toEqual([mode, status, "soft", true]);
      }
    }
  });
  test("a neutral solid badge is no accent one, and its label reads", () => {
    for (const theme of BUILT_INS) {
      const r = resolveTheme(theme, { builtins: BUILT_INS });
      for (const mode of ["light", "dark"] as const) {
        const c = evaluateColors(r.cssVars.theme, r.cssVars[mode]);
        expect(c.get("muted-foreground")).not.toEqual(c.get("primary"));
        expect(contrast(c.get("background")!, c.get("muted-foreground")!)).toBeGreaterThanOrEqual(4.5);
      }
    }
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
        else expect(Math.abs(toOklch(primary).l - toOklch(given).l)).toBeLessThan(0.07);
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
    expect(r.cssVars.light["primary-foreground"]).toBe(INK.cssVars.light?.["primary-foreground"]);
  });
  test("a sizing mode may write colors, and high contrast wins over them", () => {
    const line = (options: ResolveOptions, mode: "light" | "dark") => {
      const { theme, ...colors } = resolveTheme(APPLE, { builtins: BUILT_INS, ...options }).cssVars;
      return evaluateColors(theme, colors[mode]).get("line-strong")!.a;
    };
    for (const mode of ["light", "dark"] as const) {
      expect(line({}, mode)).toBeGreaterThan(0);
      expect(line({ touch: true }, mode)).toBe(0);
      expect(line({ touch: true, contrastHigh: true }, mode)).toBe(1);
    }
    const file = structuredClone(APPLE);
    file.ui.modes!["input-touch"]!.dark = { field: "no color" };
    const { errors } = validateTheme(JSON.stringify(file), { builtins: BUILT_INS });
    expect(errors.map((e) => e.message).join()).toContain("ui.modes.input-touch.dark.field");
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

    expect(appleTouch.cssVars.theme["input-radius"]).toBe("12px");

    const shellTouch = resolveTheme(SHELL_UI, { builtins: BUILT_INS, touch: true });
    expect(shellTouch.cssVars.theme["button-radius"]).toBe("999px");
    expect(shellTouch.cssVars.theme["input-radius"]).toBe("999px");
    expect(shellTouch.cssVars.theme["textarea-radius"]).toBe("var(--radius-container)");
    expect(shellTouch.cssVars.theme["space-control-x"]).toBe("14px");
    expect(shellTouch.cssVars.theme["space-field-x"]).toBe("18px");
    expect(shellTouch.cssVars.theme["space-button-x"]).toBe("22px");
    expect(shellTouch.cssVars.theme["space-button-icon-x"]).toBe("18px");

    const winuiDesktop = resolveTheme(WINUI, { builtins: BUILT_INS, touch: false });
    const winuiTouch = resolveTheme(WINUI, { builtins: BUILT_INS, touch: true });
    expect(winuiDesktop.cssVars.light.primary).toContain("oklch(0.49147 0.15959 254.594)");
    expect(winuiDesktop.cssVars.dark.primary).toContain("oklch(0.80403 0.12199 230.822)");
    expect(winuiDesktop.cssVars.theme["control-md"]).toBe("32px");
    expect(winuiDesktop.cssVars.theme["duration-instant"]).toBe(83);
    expect(winuiDesktop.cssVars.theme["duration-fast"]).toBe(167);
    expect(winuiDesktop.cssVars.theme["duration-base"]).toBe(250);
    expect(winuiDesktop.cssVars.theme["duration-slow"]).toBe(333);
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
    expect(m3Desktop.cssVars.theme["duration-instant"]).toBe(100);
    expect(m3Desktop.cssVars.theme["duration-fast"]).toBe(150);
    expect(m3Desktop.cssVars.theme["duration-base"]).toBe(250);
  });
  test("compact density lowers controls and padding, and touch sizing wins over it", () => {
    for (const file of BUILT_INS) {
      const standard = resolveTheme(file, { builtins: BUILT_INS }).cssVars.theme;
      const compact = resolveTheme(file, { builtins: BUILT_INS, compact: true }).cssVars.theme;
      expect(["control-sm", "control-md", "control-lg"].map((name) => compact[name])).toEqual(["20px", "24px", "28px"]);
      for (const name of ["space-control-x", "space-button-x", "space-button-icon-x", "space-container"]) {
        expect(Number.parseFloat(compact[name] as string)).toBeLessThanOrEqual(
          Number.parseFloat(standard[name] as string),
        );
      }
      expect(compact["text-body"]).toBe(standard["text-body"]);
      expect(resolveTheme(file, { builtins: BUILT_INS, touch: true, compact: true }).cssVars).toEqual(
        resolveTheme(file, { builtins: BUILT_INS, touch: true }).cssVars,
      );
    }
  });
  test("a compact control under the pointer floor is refused", () => {
    const low = {
      ...SHELL_UI,
      ui: { ...SHELL_UI.ui, modes: { "density-compact": { theme: { "control-md": "16px" } } } },
    };
    const messages = validateTheme(JSON.stringify(low), { builtins: BUILT_INS }).errors.map((e) => e.message);
    expect(messages).toContain("compact control-md is under 20 points");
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
        },
      },
      cssVars: {},
    };
    const rCustom = resolveTheme(custom, { builtins: BUILT_INS });
    expect(rCustom.controls.spinnerKind).toBe("ring");
    expect(rCustom.controls.progressSweep).toBe("dual");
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
    const bevel = winuiOps.controls.faces.primary?.light?.rest?.borderBottom ?? "";
    expect(bevel).toMatch(/^oklch\(/);
    expect(bevel).not.toContain("from");
    const opsHue = toOklch(parseColor(winuiOps.cssVars.light.primary as string)!).h;
    expect(toOklch(parseColor(bevel)!).h).toBeCloseTo(opsHue - 1.632, 0);
  });
  test("a relative color may cap a channel with min()", () => {
    const of = (primary: string, value: string) => {
      const parsed = parseColor(value, (name) => (name === "primary" ? parseColor(primary) : null));
      return parsed && toOklch(parsed);
    };
    const vivid = "oklch(0.55 0.14 260)";
    expect(of(vivid, "oklch(from {primary} 0.9 min(c, 0.02) h)")!.c).toBeCloseTo(0.02, 4);
    expect(of("oklch(0.55 0.01 260)", "oklch(from {primary} 0.9 min(c, 0.02) h)")!.c).toBeCloseTo(0.01, 4);
    expect(of(vivid, "oklch(from {primary} 0.9 calc(min(c, 0.02) / 2) h)")!.c).toBeCloseTo(0.01, 4);
    for (const bad of ["min()", "min(c", "min(c,)", "min(c 0.02)"])
      expect(of(vivid, `oklch(from {primary} 0.9 ${bad} h)`)).toBeNull();
  });
  test("a resolved theme holds no color that NSH cannot read, in shadows too", () => {
    for (const file of BUILT_INS) {
      const { cssVars, layers, controls } = resolveTheme(file, { builtins: BUILT_INS });
      expect(JSON.stringify({ cssVars, layers, controls })).not.toMatch(/from \{|var\(--(?:shade|edge|groove-)/);
    }
    const { shadow } = resolveTheme(SHELL_UI, { builtins: BUILT_INS }).layers.float;
    expect((shadow as { light: string }).light).toMatch(
      /^inset 0 2px 0 -1px oklch\(1 0 0 \/ 0\.9\), 0 12px 32px -12px oklch\(0\.3 0 [\d.]+ \/ 0\.22\), 0 2px 6px -2px oklch\(/,
    );
  });
  test("modal and float carry shadows, and content only where its theme gives one", () => {
    const r = resolveTheme(INK, { builtins: BUILT_INS });
    expect(r.layers.content.shadow).toBeUndefined();
    expect(r.layers.float.shadow).toBeDefined();
    expect(resolveTheme(SHELL_UI, { builtins: BUILT_INS }).layers.content.shadow).toBeDefined();
  });
  test("terminal colors a theme leaves out are derived", () => {
    const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
    expect(r.cssVars.light["terminal-bright-red"]).toMatch(/^oklch\(/);
  });
});

describe("high contrast", () => {
  test("every quiet fill is opaque under high contrast, and stands out from every layer", () => {
    for (const file of BUILT_INS) {
      const { cssVars } = resolveTheme(file, { builtins: BUILT_INS, contrastHigh: true });
      for (const mode of ["light", "dark"] as const) {
        const colors = evaluateColors(cssVars.theme, cssVars[mode]);
        for (const name of [
          "muted",
          "secondary",
          "accent",
          "accent-active",
          "selection",
          "success-subtle",
          "destructive-subtle",
        ])
          expect([file.ui.id, mode, name, colors.get(name)?.a]).toEqual([file.ui.id, mode, name, 1]);
      }
    }
    const { cssVars } = resolveTheme(SHELL_UI, { builtins: BUILT_INS, contrastHigh: true });
    const light = evaluateColors(cssVars.theme, cssVars.light);
    const dark = evaluateColors(cssVars.theme, cssVars.dark);
    expect(luminance(light.get("secondary")!)).toBeLessThan(luminance(light.get("chrome")!));
    expect(luminance(dark.get("secondary")!)).toBeGreaterThan(luminance(dark.get("layer-float-bg")!));
  });
});

describe("focus", () => {
  test("high contrast draws a halo theme's focus as the solid ring and leaves the other styles alone", () => {
    const style = (file: ThemeFile, contrastHigh: boolean) =>
      resolveTheme(file, { builtins: BUILT_INS, contrastHigh }).controls.focusStyle;
    expect([style(SHELL_UI, false), style(SHELL_UI, true)]).toEqual(["halo", "ring"]);
    expect([style(APPLE, false), style(APPLE, true)]).toEqual(["halo", "ring"]);
    expect([style(WINUI, false), style(WINUI, true)]).toEqual(["double", "double"]);
  });
});

describe("layers (decision 0020)", () => {
  const layerColor = (file: ThemeFile, layer: string, mode: "light" | "dark", contrastHigh = false) => {
    const { cssVars } = resolveTheme(file, { builtins: BUILT_INS, contrastHigh });
    return evaluateColors(cssVars.theme, cssVars[mode]).get(`layer-${layer}-bg`)!;
  };
  const filterOf = ({ filter }: LayerSettings, mode: "light" | "dark") =>
    typeof filter === "object" ? filter[mode] : filter;
  test("the less text a layer holds, the more it lets through, and only Shell UI and Apple let any", () => {
    expect(LAYERS).toEqual(["base", "content", "chrome", "modal", "float"]);
    for (const mode of ["light", "dark"] as const) {
      for (const file of [SHELL_UI, APPLE]) {
        const { layers } = resolveTheme(file, { builtins: BUILT_INS });
        expect(filterOf(layers.chrome, mode)).toStartWith("blur(");
        expect(layerColor(file, "chrome", mode).a).toBeLessThan(0.8);
        expect(layerColor(file, "float", mode).a).toBeCloseTo(0.86, 2);
        for (const layer of ["base", "content", "modal"]) expect(layerColor(file, layer, mode).a).toBe(1);
      }
      for (const file of [WINUI, MATERIAL]) {
        const { layers } = resolveTheme(file, { builtins: BUILT_INS });
        for (const layer of LAYERS) {
          expect(filterOf(layers[layer], mode)).toBeUndefined();
          expect(layerColor(file, layer, mode).a).toBe(1);
        }
      }
    }
  });
  test("a field or raised button is lighter than every layer of Shell UI it lies on", () => {
    const { cssVars } = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
    for (const mode of ["light", "dark"] as const) {
      const field = evaluateColors(cssVars.theme, cssVars[mode]).get("field")!;
      for (const layer of ["base", "content", "modal", "float"]) {
        const under = { ...layerColor(SHELL_UI, layer, mode), a: 1 };
        expect(toOklch(flatten(field, under)).l - toOklch(under).l).toBeGreaterThan(0.015);
      }
    }
  });
  /** How far apart two colors are in OKLab: in lightness, strength and hue together. */
  const colorDifference = (one: Rgba, other: Rgba) => {
    const [a, b] = [toOklch(one), toOklch(other)];
    const turn = ((a.h - b.h) * Math.PI) / 180;
    return Math.sqrt((a.l - b.l) ** 2 + a.c ** 2 + b.c ** 2 - 2 * a.c * b.c * Math.cos(turn));
  };
  test("the plate of a chosen segment stands out from its track on every layer", () => {
    for (const preset of [SHELL_UI, APPLE, WINUI, MATERIAL])
      for (const mode of ["light", "dark"] as const)
        for (const { track, plate } of segmentOnLayers(preset, mode))
          expect(colorDifference(plate, track)).toBeGreaterThan(0.03);
  });
  test("Shell UI's gray has a trace of the accent's hue, and none without an accent", () => {
    const accents = [undefined, "oklch(0.5876 0.1389 241.966)", "oklch(0.6034 0.1281 71.378)"];
    for (const accent of accents) {
      const { cssVars } = resolveTheme(SHELL_UI, {
        builtins: BUILT_INS,
        ...(accent && { accent: { light: accent, dark: accent } }),
      });
      for (const mode of ["light", "dark"] as const) {
        const colors = evaluateColors(cssVars.theme, cssVars[mode]);
        for (const name of ["background", "chrome", "card", "popover", "layer-chrome-bg"]) {
          const gray = toOklch(colors.get(name)!);
          expect(gray.c).toBeCloseTo(accent ? 0.002 : 0, 3);
          if (accent) expect(gray.h).toBeCloseTo(toOklch(parseColor(accent)!).h, 1);
        }
      }
    }
  });

  test("Shell UI's overlays are lighter than its cards, and its cards than the page", () => {
    for (const mode of ["light", "dark"] as const) {
      const [base, content, modal, float] = (["base", "content", "modal", "float"] as const).map(
        (layer) => toOklch(layerColor(SHELL_UI, layer, mode)).l,
      );
      expect(content!).toBeGreaterThan(base!);
      expect(Math.min(modal!, float!)).toBeGreaterThan(content!);
    }
  });
  test("a card or an overlay has a line or light in its shadow, never both", () => {
    for (const file of BUILT_INS)
      for (const contrastHigh of [false, true])
        for (const mode of ["light", "dark"] as const) {
          const { cssVars, layers } = resolveTheme(file, { builtins: BUILT_INS, contrastHigh });
          const colors = evaluateColors(cssVars.theme, cssVars[mode]);
          for (const layer of ["content", "modal", "float"] as const) {
            const { shadow } = layers[layer];
            const light = (typeof shadow === "object" ? shadow[mode] : shadow)?.includes("inset") ?? false;
            const line = colors.get(`layer-${layer}-border`)!.a > 0;
            expect([file.ui.id, layer, mode, line && light]).toEqual([file.ui.id, layer, mode, false]);
          }
        }
  });
  test("high contrast turns every layer solid and stops the blur", () => {
    for (const file of BUILT_INS)
      for (const mode of ["light", "dark"] as const) {
        const { layers } = resolveTheme(file, { builtins: BUILT_INS, contrastHigh: true });
        for (const layer of LAYERS) {
          expect(layerColor(file, layer, mode, true).a).toBe(1);
          expect(layers[layer].filter).toBeUndefined();
        }
      }
  });
  test("Material's bars, modals and overlays are tones of the primary's hue", () => {
    const resolved = resolveTheme(MATERIAL, { builtins: BUILT_INS });
    for (const mode of ["light", "dark"] as const) {
      const colors = evaluateColors(resolved.cssVars.theme, resolved.cssVars[mode]);
      const hue = toOklch(colors.get("primary")!).h;
      for (const token of ["chrome", "layer-modal-bg", "layer-float-bg"]) {
        const tone = toOklch(colors.get(token)!);
        expect(tone.c).toBeGreaterThan(0.01);
        expect(Math.abs(tone.h - hue)).toBeLessThan(2);
      }
    }
  });
  test("every ink of Shell UI reads on its page, its cards, its overlays and its bars", () => {
    const { cssVars } = resolveTheme(SHELL_UI, { builtins: BUILT_INS });
    for (const mode of ["light", "dark"] as const) {
      const colors = evaluateColors(cssVars.theme, cssVars[mode]);
      const page = colors.get("background")!;
      const card = colors.get("card")!;
      // A card is lighter than the page in both appearances.
      expect(luminance(card)).toBeGreaterThan(luminance(page));
      const surfaces = ["layer-chrome-bg", "layer-modal-bg", "layer-float-bg"].map((k) =>
        flatten(colors.get(k)!, page),
      );
      for (const surface of [page, card, ...surfaces])
        for (const ink of ["foreground", "muted-foreground"])
          expect(contrast(colors.get(ink)!, surface)).toBeGreaterThanOrEqual(4.5);
    }
  });
  test("a trigger that starts from the secondary button follows it, and keeps what it writes itself", () => {
    const child = {
      ui: {
        ...WINUI.ui,
        id: "child",
        extends: WINUI.ui.id,
        controls: {
          faces: {
            secondary: { light: { hover: { background: "oklch(0.9 0 0)" } } },
            trigger: { light: { active: { background: "oklch(0.8 0 0)" } } },
          },
        },
      },
      cssVars: {},
    } satisfies ThemeFile;
    const { secondary, trigger } = resolveTheme(child, { builtins: BUILT_INS }).controls.faces;
    expect(trigger!.light!.hover).toEqual({ background: "oklch(0.9 0 0)" });
    expect(trigger!.light!.active).toEqual({ ...secondary!.light!.active, background: "oklch(0.8 0 0)" });
    expect(trigger!.dark).toEqual(secondary!.dark);
    expect(trigger).not.toHaveProperty("from");
  });
  test("a paint reaches every face and shadow that names it, also from a theme that extends this one", () => {
    const child = {
      ui: {
        ...SHELL_UI.ui,
        id: "child",
        extends: SHELL_UI.ui.id,
        paints: {
          light: {
            shade: "oklch(from {primary} l c h / 0.5)",
            "shade-near": "oklch(from {primary} l c h / 0.5)",
          },
        },
      },
      cssVars: { light: { primary: "oklch(0.5 0.05 265)" } },
    } satisfies ThemeFile;
    const { controls, layers } = resolveTheme(child, { builtins: BUILT_INS });
    const shade = /oklch\(0\.5 0\.05 26[45](\.\d+)? \/ 0\.5\)/;
    expect(controls.faces.field!.light!.shadow).toMatch(shade);
    expect(controls.faces.secondary!.light!.rest!.shadow).toMatch(shade);
    expect((layers.modal.shadow as { light: string }).light).toMatch(shade);
    expect(JSON.stringify({ controls, layers })).not.toContain("var(--");
  });
  test("an unknown paint, one named like a token, and one in a shadow that both appearances share are rejected", () => {
    const messages = (ui: Partial<ThemeFile["ui"]>) =>
      validateTheme(
        JSON.stringify({ ui: { ...SHELL_UI.ui, id: "child", extends: SHELL_UI.ui.id, ...ui }, cssVars: {} }),
        { builtins: BUILT_INS },
      )
        .errors.map((e) => e.message)
        .join("\n");
    const card = (shadow: string) => ({ controls: { faces: { card: { light: { shadow } } } } });
    expect(messages(card("0 1px 2px var(--shade)"))).toBe("");
    expect(messages(card("0 1px 2px var(--gloom)"))).toContain("--gloom");
    expect(messages({ paints: { light: { primary: "oklch(0 0 0)" } } })).toContain("ui.paints.light.primary");
    expect(messages({ paints: { light: { gloom: "#000000" } } })).toContain("ui.paints.light.gloom");
    expect(messages({ layers: { float: { shadow: "0 1px 2px var(--shade)" } } })).toContain("ui.layers.float.shadow");
  });
  test("a trigger with fills of its own never gets more see-through when pointed at or pressed", () => {
    const alpha = (fill: string) => Number(/\/\s*([\d.]+)\s*\)/.exec(fill)?.[1] ?? 1);
    for (const mode of ["light", "dark"] as const) {
      const trigger = resolveTheme(WINUI, { builtins: BUILT_INS }).controls.faces.trigger![mode]!;
      let last = alpha(trigger.rest!.background!);
      for (const state of ["hover", "active"] as const) {
        const next = alpha(trigger[state]!.background!);
        expect(next).toBeGreaterThanOrEqual(last);
        last = next;
      }
    }
  });
  test("Shell UI's overlays have a line under high contrast alone, in place of the light on their edge", () => {
    for (const mode of ["light", "dark"] as const)
      for (const layer of ["modal", "float"]) {
        const alpha = (contrastHigh: boolean) => {
          const { cssVars } = resolveTheme(SHELL_UI, { builtins: BUILT_INS, contrastHigh });
          return evaluateColors(cssVars.theme, cssVars[mode]).get(`layer-${layer}-border`)!.a;
        };
        expect(alpha(false)).toBe(0);
        expect(alpha(true)).toBe(1);
      }
  });
  test("Shell UI's selection and hover are veils of the product color, and its cards lie lighter than the page", () => {
    const hue = 270;
    const brand = `oklch(0.6 0.2 ${hue})`;
    for (const mode of ["light", "dark"] as const) {
      const r = resolveTheme(SHELL_UI, { builtins: BUILT_INS, accent: { light: brand, dark: brand } });
      const colors = evaluateColors(r.cssVars.theme, r.cssVars[mode]);
      for (const name of ["accent", "selection", "primary-subtle"]) {
        const veil = toOklch(colors.get(name)!);
        expect(veil.c).toBeGreaterThan(0.05);
        expect(Math.abs(veil.h - hue)).toBeLessThan(8);
      }
      expect(toOklch(colors.get("card")!).l).toBeGreaterThan(toOklch(colors.get("background")!).l);
    }
    const high = resolveTheme(SHELL_UI, { builtins: BUILT_INS, contrastHigh: true });
    for (const mode of ["light", "dark"] as const) {
      const colors = evaluateColors(high.cssVars.theme, high.cssVars[mode]);
      for (const name of ["accent", "selection", "primary-subtle"]) expect(colors.get(name)!.a).toBe(1);
    }
  });
  test("a toggle that is on in a track shows its icon on the plate of a segment, on every layer", () => {
    for (const preset of [SHELL_UI, APPLE, WINUI, MATERIAL])
      for (const mode of ["light", "dark"] as const)
        for (const { plate, ink } of segmentOnLayers(preset, mode))
          expect(contrast(ink, plate)).toBeGreaterThanOrEqual(3);
  });
  test("WinUI's sidebar is the plain color of Mica, darker than the page beside it", () => {
    const r = resolveTheme(WINUI, { builtins: BUILT_INS });
    for (const mode of ["light", "dark"] as const) {
      const colors = evaluateColors(r.cssVars.theme, r.cssVars[mode]);
      expect(luminance(colors.get("chrome")!)).toBeLessThan(luminance(colors.get("background")!));
      expect(luminance(colors.get("background")!)).toBeLessThan(luminance(colors.get("card")!));
    }
  });
  test("Material's surfaces keep the order of Material 3's container tones", () => {
    const r = resolveTheme(MATERIAL, { builtins: BUILT_INS });
    for (const mode of ["light", "dark"] as const) {
      const colors = evaluateColors(r.cssVars.theme, r.cssVars[mode]);
      const steps = ["background", "card", "chrome", "layer-modal-bg", "muted"].map((k) => toOklch(colors.get(k)!).l);
      const rising = mode === "dark" ? steps : steps.toReversed();
      for (let i = 1; i < rising.length; i++) expect(rising[i]!).toBeGreaterThan(rising[i - 1]!);
      expect(colors.get("layer-float-bg")).toEqual(colors.get("chrome"));
    }
  });
});

describe("inheritance", () => {
  test("a face written once is light and dark, also over a parent that has one for each", () => {
    const child = (faces: unknown) =>
      ({ ui: { ...SHELL_UI.ui, id: "child", extends: SHELL_UI.ui.id, controls: { faces } }, cssVars: {} }) as ThemeFile;
    const parent = resolveTheme(SHELL_UI, { builtins: BUILT_INS }).controls.faces.primary!;
    const { primary } = resolveTheme(child({ primary: { active: { opacity: 0.5 } } }), { builtins: BUILT_INS }).controls
      .faces;
    for (const mode of ["light", "dark"] as const) {
      expect(primary![mode]!.active!.opacity).toBe(0.5);
      expect(primary![mode]!.rest).toEqual(parent[mode]!.rest);
    }
    const bad = validateTheme(JSON.stringify(child({ mark: { shadow: "0 1px 2px var(--gloom)" } })), {
      builtins: BUILT_INS,
    });
    expect(bad.errors.map((e) => e.message).join()).toContain("--gloom");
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
            style: "borderless",
          },
        },
      },
      cssVars: {},
    };
    const baseWin = resolveTheme(WINUI, { builtins: BUILT_INS });
    const merged = resolveTheme(custom, { builtins: BUILT_INS });
    // Overridden light hover is applied while parent light rest & dark faces stay intact
    expect(merged.controls.faces.primary?.light?.hover?.background).toBe("oklch(0.5 0.15 240)");
    expect(merged.controls.faces.primary?.light?.rest).toEqual(baseWin.controls.faces.primary?.light?.rest);
    expect(merged.controls.faces.primary?.dark).toEqual(baseWin.controls.faces.primary?.dark);
    expect(merged.controls.faces.trigger).toEqual(baseWin.controls.faces.trigger);
    // One changed switch setting keeps the parent's others
    expect(merged.controls.switch).toEqual({ ...baseWin.controls.switch, style: "borderless" });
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
  test("only chrome blurs, a filter is a blur and a saturation, and a layer has nothing else", () => {
    const errors = (layers: unknown) =>
      validateTheme(user({}, { extends: SHELL_UI.ui.id, layers: layers as ThemeFile["ui"]["layers"] }), {
        builtins: BUILT_INS,
      }).errors.map((e) => e.message);
    expect(errors({ chrome: { filter: { light: "blur(20px) saturate(150%)", dark: "blur(20px)" } } })).toEqual([]);
    expect(errors({ chrome: { filter: "brightness(2)" } }).join()).toContain("ui.layers.chrome.filter");
    expect(errors({ float: { filter: "blur(20px)" } }).join()).toContain("ui.layers.float.filter");
    expect(errors({ chrome: { material: "glass" } }).join()).toContain("ui.layers.chrome.material");
    expect(errors({ roof: {} }).join()).toContain("ui.layers.roof");
  });
  test("a user theme can extend only a built-in theme", () => {
    const r = validateTheme(user({}, { extends: "dev.example.other" }), { builtins: BUILT_INS });
    expect(r.errors.some((e) => e.check === "completeness")).toBe(true);
  });
  test("invalid ui.controls enums and non-OKLCH face paints are rejected", () => {
    const bad = validateTheme(
      user(
        {},
        {
          extends: SHELL_UI.ui.id,
          controls: {
            menuHighlight: "neon" as "accent",
            faces: {
              card: { light: { background: "#ffffff", border: "token:does-not-exist" } },
            },
          },
        },
      ),
      { builtins: BUILT_INS },
    );
    expect(bad.errors.some((e) => e.message.includes("menuHighlight"))).toBe(true);
    expect(bad.errors.some((e) => e.message.includes("OKLCH"))).toBe(true);
    expect(bad.errors.some((e) => e.check === "references" && e.message.includes("does-not-exist"))).toBe(true);
  });
});
