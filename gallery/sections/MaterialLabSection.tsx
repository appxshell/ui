// Gallery Section 10 · Material lab: every named material on every backend, next to the operating system's own effects.
// For whoever tunes the renderer; apps never see these switches. One of the gallery files the gate lets import
// components/core, because it draws with the internal MaterialView.

import { type BackdropMaterial, batch, type JSX, type MacOsBackdropMaterial, platform, signal, token, View } from "nsh";
import {
  Badge,
  Card,
  MATERIAL_INTENSITY_FACTOR,
  MATERIAL_REGISTRY,
  type MaterialBackend,
  type MaterialIntensity,
  type MaterialIntensityValue,
  type MaterialPreset,
  resolveMaterialIntensity,
  SegmentedControl,
  Slider,
  Text,
} from "xshell-ui";
import { resolveCssMaterialStyle, resolveGlassTransfer, supportsCssBlur, supportsNativeGlass } from "xshell-ui/theme";

import { cx, MaterialView, resolveSurface, surfaceCornerRadius } from "../../components/core";
import { MaterialStage } from "./MaterialStage";

const NAMED_MATERIALS: readonly {
  key: MaterialPreset;
  title: string;
  group: "glass" | "specialty";
  summary: string;
}[] = [
  { key: "glass-clear", title: "glass-clear", group: "glass", summary: "Crystal bezel · RGB disp" },
  { key: "glass", title: "glass", group: "glass", summary: "Optical glass · 45° rim" },
  { key: "mist", title: "mist", group: "glass", summary: "Bar mist · top/bottom light" },
  { key: "frosted", title: "frosted", group: "glass", summary: "Dense modal frost" },
  { key: "acrylic", title: "acrylic", group: "specialty", summary: "Fluent grain + lum" },
  { key: "smoked", title: "smoked", group: "specialty", summary: "Dimmed contrast OSD" },
  { key: "mica", title: "mica", group: "specialty", summary: "Wide wallpaper wash" },
];

const CALIBRATION_PAIRS: readonly { key: "glass-clear" | "glass"; title: string; preset: MaterialPreset }[] = [
  { key: "glass-clear", title: 'glassEffect: "clear"', preset: "glass-clear" },
  { key: "glass", title: 'glassEffect: "regular"', preset: "glass" },
];

const CALIBRATION_BACKENDS: readonly {
  key: "native" | "shader" | "css";
  badge: string;
  tone: "info" | "accent" | "success";
}[] = [
  { key: "native", badge: "native", tone: "info" },
  { key: "shader", badge: "wgsl", tone: "accent" },
  { key: "css", badge: "css", tone: "success" },
];

const INTENSITY_TIERS: readonly { value: MaterialIntensity | "custom"; label: string }[] = [
  { value: "ultraThin", label: "UltraThin" },
  { value: "thin", label: "Thin" },
  { value: "regular", label: "Regular" },
  { value: "thick", label: "Thick" },
];

const BACKEND_ROWS: readonly {
  key: Exclude<MaterialBackend, "auto">;
  badge: string;
  tone: "info" | "accent" | "success" | "neutral";
  label: string;
}[] = [
  {
    key: "native",
    badge: "native",
    tone: "info",
    label:
      "ROW 1 · NATIVE (Liquid Glass glassEffect + glassTintColor for glass-clear/glass/mist/frosted on iOS/macOS 26+ & Android 13+; semantic macOS NSVisualEffectMaterial / iOS UIBlurEffect for acrylic/smoked/mica & earlier OS)",
  },
  {
    key: "shader",
    badge: "wgsl",
    tone: "accent",
    label: "ROW 2 · WGSL UBER-SHADER (Quarter-circle Bezel + RGB Dispersion + Key/Fill & Along Rim + Press Glow)",
  },
  {
    key: "css",
    badge: "css",
    tone: "success",
    label:
      "ROW 3 · PURE CSS BACKEND (Exact backdropFilter + OKLCH maskImage tint-strip on Apple + 135°/180° sheen + multi-layer shadow; never hijacked by NSVisualEffectView)",
  },
  {
    key: "solid",
    badge: "solid",
    tone: "neutral",
    label: "ROW 4 · SOLID (High Contrast / Terminal / Nested opaque fallback)",
  },
];

const LIQUID_GLASS_PRESETS = [
  {
    key: "clear",
    title: "glassEffect · clear",
    effect: "clear" as const,
    tinted: false,
    detail: "Pure system liquid glass",
  },
  {
    key: "regular",
    title: "glassEffect · regular",
    effect: "regular" as const,
    tinted: true,
    detail: "System glass + glass-tint",
  },
  {
    key: "clear-int",
    title: "clear interactive",
    effect: "clear interactive" as const,
    tinted: false,
    detail: "Press-reactive clear glass",
  },
  {
    key: "regular-int",
    title: "regular interactive",
    effect: "regular interactive" as const,
    tinted: true,
    detail: "Press-reactive tinted glass",
  },
] as const;

const MACOS_MATERIALS: readonly { key: MacOsBackdropMaterial; detail: string }[] = [
  { key: "headerView", detail: "Top chrome / toolbar" },
  { key: "sidebar", detail: "Navigation sidebar" },
  { key: "popover", detail: "Floating popover" },
  { key: "sheet", detail: "Modal sheet panel" },
  { key: "hudWindow", detail: "Translucent HUD" },
  { key: "underWindowBackground", detail: "Window under-layer" },
];

const IOS_MATERIALS: readonly { key: BackdropMaterial; detail: string }[] = [
  { key: "ultraThin", detail: "UIBlurEffect ultraThin" },
  { key: "thin", detail: "UIBlurEffect thin" },
  { key: "regular", detail: "UIBlurEffect regular" },
  { key: "thick", detail: "UIBlurEffect thick" },
  { key: "chrome", detail: "UIBlurEffect chrome" },
];

const readToken = (name: string) => String(token(name as Parameters<typeof token>[0]));

function formatRowDetail(
  backend: Exclude<MaterialBackend, "auto">,
  preset: MaterialPreset,
  intensity: MaterialIntensityValue,
  interactive = true,
): string {
  const s = resolveMaterialIntensity(MATERIAL_REGISTRY[preset], intensity);
  if (backend === "native") {
    const host = { os: platform.os, version: platform.version };
    if (s.nativeGlass !== "none" && supportsNativeGlass(host)) {
      const effect = interactive ? `${s.nativeGlass} interactive` : s.nativeGlass;
      const tintDelta = preset === "mist" ? 0.18 : preset === "frosted" ? 0.36 : 0;
      return tintDelta > 0 ? `glassEffect: "${effect}" + tint(${tintDelta})` : `glassEffect: "${effect}"`;
    }
    if (platform.os === "macos") return `macos.backdrop: "${s.macosMaterial}" (withinWindow)`;
    if (platform.os === "ios") return `ios.backdropMaterial: "${s.iosMaterial}" + blur(${s.iosBlurRadius}px)`;
    if (supportsCssBlur(host)) return `fallback: backdropFilter blur(${s.blur}px)`;
    return "fallback: solid (no native backdrop)";
  }
  if (backend === "css") {
    const angle = s.rimMode === "along" ? "180°" : "135°";
    const gain = s.dim < 1 ? ` · dim ${s.dim}` : ` · darkGain ${s.darkGain}`;
    const mask = platform.os === "macos" || platform.os === "ios" ? "maskImage + " : "";
    const { dense } = resolveGlassTransfer(preset, false, intensity);
    const { backdropFilter } = resolveCssMaterialStyle(platform.os, s, false, intensity, dense);
    const blurPart = /blur\([^)]*\)/.exec(backdropFilter)?.[0] ?? "blur(0px)";
    return `CSS · ${mask}${blurPart} · veil ${Math.round(s.tintScale * 100)}% · ${angle}${gain}`;
  }
  if (backend === "solid") {
    return "solid · layer-float-bg + border";
  }
  const parts = [`b${s.blur}`, `v${Math.round(s.tintScale * 100)}%`, s.rimMode === "along" ? "along" : "diag"];
  if (s.refract > 0) parts.push(`r${s.refract}`);
  if (s.dispersion > 0) parts.push(`d${s.dispersion}`);
  if (s.noise > 0) parts.push(`n${s.noise}`);
  if (s.dim < 1) parts.push(`dim${s.dim}`);
  return `WGSL · ${parts.join(" · ")}`;
}

/**
 * Per-card calibrated optical target for Section 10: places identical vivid color blocks, a horizontal ruler bar, and
 * high-contrast text straddling all four edges of every material card so bezel refraction, RGB dispersion, blur, and
 * specular rims can be judged identically across all 4 backends × 7 presets.
 */
function MaterialTargetCard(props: { children: JSX.Element }) {
  return (
    <Card variant="inset" radius="modal" class="relative overflow-hidden px-3.5 py-4">
      <View class="pointer-events-none absolute inset-0 justify-between">
        {/* Top strip straddling the top edge & top corners */}
        <View class="flex-row items-center justify-between px-2 pt-1">
          <View class="bg-primary size-9 rounded-full" />
          <Text role="caption" mono tabular numberOfLines={1}>
            EDGE 0123 · 顶部压边
          </Text>
          <View class="bg-warning size-8 rounded-(--radius-control)" />
        </View>

        {/* Middle high-contrast stripe + text crossing left & right borders */}
        <View class="relative justify-center gap-0.5">
          <View class="flex-row items-center justify-between">
            <View class="bg-destructive h-7 w-7 rounded-full" />
            <View class="bg-info h-2 flex-1" />
            <View class="bg-success h-7 w-7 rounded-full" />
          </View>
          <View class="absolute inset-x-0 items-center">
            <Text role="label" mono numberOfLines={1}>
              AaBbCc · 玻璃边缘折射色散测试 · 012345
            </Text>
          </View>
        </View>

        {/* Bottom strip straddling the bottom edge & bottom corners */}
        <View class="flex-row items-center justify-between px-2 pb-1">
          <View class="bg-info size-8 rounded-(--radius-control)" />
          <Text role="caption" mono tabular numberOfLines={1}>
            CAUSTIC · 底部压边
          </Text>
          <View class="bg-primary size-9 rounded-full" />
        </View>
      </View>

      <View class="relative">{props.children}</View>
    </Card>
  );
}

/** One material on one backend, on the float layer's paint and the dialog radius. */
function MaterialSample(props: {
  preset: MaterialPreset;
  backend: MaterialBackend;
  intensity: MaterialIntensityValue;
  interactive: boolean;
  children: JSX.Element;
}) {
  return (
    <MaterialView
      interactive={props.interactive}
      resolve={(context) =>
        resolveSurface({
          layer: "float",
          material: { kind: props.preset, backend: props.backend, intensity: props.intensity },
          cornerRadius: surfaceCornerRadius("modal"),
          interactive: props.interactive,
          nested: context.nested,
          allowShader: context.allowShader,
        })
      }
      look={(translucent) =>
        cx(
          "rounded-(--dialog-radius) p-3",
          translucent
            ? "relative overflow-hidden"
            : "bg-layer-float-bg border-layer-float-border border-(length:--stroke-control)",
        )
      }
    >
      {props.children}
    </MaterialView>
  );
}

/** Section 10: 4-row side-by-side matrix comparing Native, WGSL, CSS, and Solid across all 7 named material presets. */
export function MaterialLabSection(props: { narrow: boolean; appearance: "light" | "dark" }) {
  const tier = signal<MaterialIntensity | "custom">("regular");
  const factorPct = signal(Math.round(MATERIAL_INTENSITY_FACTOR.regular * 100));
  const activeIntensity = (): MaterialIntensityValue => {
    const t = tier();
    return t === "custom" ? factorPct() / 100 : t;
  };

  return (
    <Card class="p-(--space-container)">
      <View class="gap-4">
        <View class="gap-0.5">
          <Text role="title" headingLevel={2}>
            10 · Material Lab (Native · WGSL · CSS · Solid)
          </Text>
          <Text role="caption" mono tabular tone="muted">
            First 4: Liquid Glass (glass-clear · glass · mist · frosted) · Last 3: Specialty (acrylic · smoked · mica) ·
            Mode: {props.appearance}
          </Text>
        </View>

        <View class={props.narrow ? "gap-3" : "flex-row flex-wrap items-center justify-between gap-4"}>
          <View class="gap-1">
            <Text role="caption" tone="muted">
              INTENSITY TIER (UIBlurEffect.Style)
            </Text>
            <SegmentedControl
              testID="material-intensity-tier"
              native={false}
              fill={props.narrow}
              items={INTENSITY_TIERS}
              value={tier()}
              onChange={({ value: v }) => {
                if (v === "custom") return;
                batch(() => {
                  tier.set(v);
                  factorPct.set(Math.round(MATERIAL_INTENSITY_FACTOR[v] * 100));
                });
              }}
            />
          </View>
          <View class={props.narrow ? "w-full gap-1" : "min-w-64 flex-1 gap-1"}>
            <Text role="caption" tone="muted">
              NORMALIZED INTENSITY ({tier() === "custom" ? "custom" : tier()} · {Math.round(factorPct())}%)
            </Text>
            <Slider
              testID="material-intensity-slider"
              accessibilityLabel="Material optical intensity"
              min={0}
              max={100}
              step={0.1}
              value={factorPct()}
              valueVisible
              formatValue={(v) => `${Math.round(v)}%`}
              onChange={({ value: v }) => {
                batch(() => {
                  factorPct.set(v);
                  const matched = (Object.entries(MATERIAL_INTENSITY_FACTOR) as [MaterialIntensity, number][]).find(
                    ([, f]) => Math.round(f * 100) === v,
                  );
                  tier.set(matched ? matched[0] : "custom");
                });
              }}
            />
          </View>
        </View>

        <View class="gap-4">
          <Text role="caption" tone="muted">
            CALIBRATION BENCH (STATIC · NO INTERACTIVE) — VERTICAL STACK: NATIVE / WGSL / CSS
          </Text>
          <View class={props.narrow ? "gap-4" : "flex-row flex-wrap items-start gap-4"}>
            <Each of={CALIBRATION_PAIRS} key={(pair) => pair.key}>
              {(pair) => (
                <View class={props.narrow ? "w-full gap-2" : "min-w-80 flex-1 gap-2"}>
                  <Text role="caption" mono tone="muted">
                    {pair().title} (static · interactive=false)
                  </Text>
                  <View class="gap-2.5">
                    <Each of={CALIBRATION_BACKENDS} key={(b) => b.key}>
                      {(b) => (
                        <MaterialTargetCard>
                          <MaterialSample
                            preset={pair().preset}
                            backend={b().key}
                            intensity={activeIntensity()}
                            interactive={false}
                          >
                            <View class="min-w-0 gap-1">
                              <View class="flex-row items-center justify-between gap-2">
                                <Text role="label" mono class="min-w-0 flex-1">
                                  {pair().key}
                                </Text>
                                <Badge tone={b().tone} label={b().badge} />
                              </View>
                              <Text role="caption" mono tone="muted">
                                {formatRowDetail(b().key, pair().preset, activeIntensity(), false)}
                              </Text>
                            </View>
                          </MaterialSample>
                        </MaterialTargetCard>
                      )}
                    </Each>
                  </View>
                </View>
              )}
            </Each>
          </View>
        </View>

        <Each of={BACKEND_ROWS} key={(row) => row.key}>
          {(row) => (
            <View class="gap-1.5">
              <Text role="caption" tone="muted">
                {row().label}
              </Text>
              <View class={props.narrow ? "gap-2.5" : "flex-row flex-wrap items-stretch gap-3"}>
                <Each of={NAMED_MATERIALS} key={(m) => m.key}>
                  {(m) => (
                    <View class={props.narrow ? "w-full" : "min-w-56 flex-1"}>
                      <MaterialTargetCard>
                        <MaterialSample
                          preset={m().key}
                          backend={row().key}
                          intensity={activeIntensity()}
                          interactive={row().key !== "solid"}
                        >
                          <View class="min-w-0 gap-1">
                            <View class="flex-row items-center justify-between gap-2">
                              <Text role="label" mono class="min-w-0 flex-1">
                                {m().title}
                              </Text>
                              <View class="shrink-0 flex-row items-center gap-1">
                                <Badge
                                  tone={m().group === "glass" ? "accent" : "neutral"}
                                  label={m().group === "glass" ? "glass" : "spec"}
                                />
                                <Badge tone={row().tone} label={row().badge} />
                              </View>
                            </View>
                            <Text role="caption" tone="muted">
                              {m().summary}
                            </Text>
                            <Text role="caption" mono tone="muted">
                              {formatRowDetail(row().key, m().key, activeIntensity())}
                            </Text>
                          </View>
                        </MaterialSample>
                      </MaterialTargetCard>
                    </View>
                  )}
                </Each>
              </View>
            </View>
          )}
        </Each>

        <View class="gap-3">
          <MaterialStage
            narrow={props.narrow}
            label="RAW SYSTEM LIQUID GLASS — NSH glassEffect (iOS 26+ / macOS 26+ / Android 13+; interactive on macOS 27+)"
          >
            <Each of={LIQUID_GLASS_PRESETS} key={(p) => p.key}>
              {(p) => (
                <View class={props.narrow ? "w-full" : "min-w-52 flex-1"}>
                  <View
                    class="border-glass-rim overflow-hidden rounded-(--dialog-radius) border-(length:--stroke-hairline) p-3"
                    style={{
                      borderCurve: "continuous",
                      glassEffect: p().effect,
                      ...(p().tinted ? { glassTintColor: readToken("glass-tint") } : {}),
                      backdropFilter: p().tinted ? "blur(16px) saturate(155%)" : "blur(8px) saturate(165%)",
                    }}
                  >
                    <View class="gap-1">
                      <View class="flex-row items-center justify-between gap-1">
                        <Text role="label">{p().title}</Text>
                        <Badge tone="info" label="native" />
                      </View>
                      <Text role="caption" tone="muted">
                        {p().detail}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </Each>
          </MaterialStage>

          <If when={platform.os === "macos"}>
            <MaterialStage narrow={props.narrow} label="macOS SYSTEM BACKDROP — NSVisualEffectMaterial (withinWindow)">
              <Each of={MACOS_MATERIALS} key={(m) => m.key}>
                {(m) => (
                  <View class={props.narrow ? "w-full" : "min-w-44 flex-1"}>
                    <View
                      macos={{ backdrop: { material: m().key, blending: "withinWindow" } }}
                      class="border-glass-rim overflow-hidden rounded-(--dialog-radius) border-(length:--stroke-hairline) p-3"
                      style={{ borderCurve: "continuous" }}
                    >
                      <View class="gap-0.5">
                        <Text role="label" mono>
                          {m().key}
                        </Text>
                        <Text role="caption" tone="muted">
                          {m().detail}
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
              </Each>
            </MaterialStage>
          </If>

          <If when={platform.os === "ios"}>
            <MaterialStage
              narrow={props.narrow}
              label="iOS SYSTEM BACKDROP — UIBlurEffectStyle (ios.backdropMaterial + blur(30px))"
            >
              <Each of={IOS_MATERIALS} key={(m) => m.key}>
                {(m) => (
                  <View class={props.narrow ? "w-full" : "min-w-44 flex-1"}>
                    <View
                      ios={{ backdropMaterial: m().key }}
                      class="border-glass-rim overflow-hidden rounded-(--dialog-radius) border-(length:--stroke-hairline) p-3"
                      style={{
                        borderCurve: "continuous",
                        backdropFilter: "blur(30px)",
                        backgroundColor: props.appearance === "dark" ? "oklch(0.15 0 0 / 0.06)" : "oklch(1 0 0 / 0.06)",
                      }}
                    >
                      <View class="gap-0.5">
                        <Text role="label" mono>
                          {m().key}
                        </Text>
                        <Text role="caption" tone="muted">
                          {m().detail}
                        </Text>
                      </View>
                    </View>
                  </View>
                )}
              </Each>
            </MaterialStage>
          </If>

          <If when={platform.os === "windows"}>
            <MaterialStage narrow={props.narrow} label="WINDOWS SYSTEM BACKDROP — windows.backdrop (blur)">
              <View class={props.narrow ? "w-full" : "min-w-60 flex-1"}>
                <View
                  windows={{ backdrop: { material: "blur" } }}
                  class="border-glass-rim overflow-hidden rounded-(--dialog-radius) border-(length:--stroke-hairline) p-3"
                  style={{ borderCurve: "continuous" }}
                >
                  <View class="gap-0.5">
                    <Text role="label" mono>
                      windows.backdrop: blur
                    </Text>
                    <Text role="caption" tone="muted">
                      WinUI Acrylic-style compositor blur
                    </Text>
                  </View>
                </View>
              </View>
            </MaterialStage>
          </If>
        </View>
      </View>
    </Card>
  );
}
