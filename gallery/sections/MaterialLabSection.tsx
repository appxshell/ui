// Gallery Section 09: Material & Optical Glass Lab comparing theme-driven <Surface>,
// custom WGSL optical glass shader, native OS glass/backdrop materials, and CSS backdropFilter.

import {
  type BackdropMaterial,
  type JSX,
  type MacOsBackdropMaterial,
  platform,
  Shader,
  shadersAvailable,
  token,
  View,
} from "nsh";
import { Badge, OPTICAL_GLASS_WGSL, Surface, Text, windowBackdrop } from "xshell-ui";

const WGSL_PRESETS = [
  {
    key: "clear",
    title: "WGSL · Clear",
    detail: "blur 5 · tint 0.25 · refract 5",
    blur: 5,
    lightSat: 1.75,
    darkSat: 1.32,
    tintScale: 0.25,
    refract: 5.0,
  },
  {
    key: "regular",
    title: "WGSL · Regular",
    detail: "blur 14 · tint 0.58 · refract 3.5",
    blur: 14,
    lightSat: 1.65,
    darkSat: 1.42,
    tintScale: 0.58,
    refract: 3.5,
  },
  {
    key: "frosted",
    title: "WGSL · Frosted",
    detail: "blur 22 · tint 0.85 · refract 2",
    blur: 22,
    lightSat: 1.7,
    darkSat: 1.42,
    tintScale: 0.85,
    refract: 2.0,
  },
  {
    key: "bar",
    title: "WGSL · Chrome Bar",
    detail: "blur 18 · tint 0.78 · refract 2",
    blur: 18,
    lightSat: 1.45,
    darkSat: 1.38,
    tintScale: 0.78,
    refract: 2.0,
  },
] as const;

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

const CSS_BLUR_PRESETS = [
  { key: "soft", title: "blur(6px)", filter: "blur(6px) saturate(135%)", detail: "Light frosted wash" },
  { key: "medium", title: "blur(16px)", filter: "blur(16px) saturate(160%)", detail: "Standard popover blur" },
  { key: "heavy", title: "blur(28px)", filter: "blur(28px) saturate(180%)", detail: "Dense modal frost" },
] as const;

const readToken = (name: string) => String(token(name as Parameters<typeof token>[0]));

/** Shared backdrop target combining crisp text, monospace rulers, stripes and vivid shapes beneath material cards. */
function MaterialStage(props: { label: string; narrow: boolean; children: JSX.Element }) {
  return (
    <View class="gap-1.5">
      <Text role="caption" tone="muted">
        {props.label}
      </Text>
      <Surface variant="inset" radius="modal" class="relative overflow-hidden">
        <View class="pointer-events-none absolute inset-0 justify-between px-5 py-3">
          <View class="flex-row items-center justify-between gap-2">
            <Text role="caption" mono tabular tone="muted" numberOfLines={1}>
              OPTICAL CLARITY TARGET · 透明度 / 折射 / 模糊测试
            </Text>
            <Text role="caption" mono tabular tone="accent" numberOfLines={1}>
              AaBbCc · 0123456789 · OKLCH
            </Text>
          </View>
          <View class="relative flex-1 justify-center">
            <View class="flex-row items-center justify-around">
              <View class={props.narrow ? "bg-primary size-14 rounded-full" : "bg-primary size-20 rounded-full"} />
              <View
                class={
                  props.narrow ? "bg-info size-12 rounded-(--radius-modal)" : "bg-info size-18 rounded-(--radius-modal)"
                }
              />
              <View class={props.narrow ? "bg-success size-14 rounded-full" : "bg-success size-20 rounded-full"} />
              <View
                class={
                  props.narrow
                    ? "bg-warning size-12 rounded-(--radius-container)"
                    : "bg-warning size-18 rounded-(--radius-container)"
                }
              />
              <View
                class={props.narrow ? "bg-destructive size-14 rounded-full" : "bg-destructive size-20 rounded-full"}
              />
            </View>
            <View class="absolute inset-0 justify-center gap-1 px-2">
              <Text role={props.narrow ? "title" : "headline"} numberOfLines={1}>
                APP X SHELL · 材质透明度对比 0123456789 · LIQUID GLASS & BACKDROP
              </Text>
              <Text role="body" numberOfLines={1}>
                The quick brown fox jumps over the lazy dog · 透过玻璃面板观察文字虚化、饱和度与边缘折射效果
              </Text>
            </View>
          </View>
          <View class="flex-row items-center justify-between gap-2">
            <Text role="caption" mono tabular tone="muted" numberOfLines={1}>
              1234567890 · SPECULAR RIM · BLUR RADIUS · TINT LEGIBILITY
            </Text>
            <View class="shrink-0 flex-row items-center gap-1">
              <View class="bg-primary h-2.5 w-6 rounded-full" />
              <View class="bg-info h-2.5 w-6 rounded-full" />
              <View class="bg-success h-2.5 w-6 rounded-full" />
              <View class="bg-warning h-2.5 w-6 rounded-full" />
              <View class="bg-destructive h-2.5 w-6 rounded-full" />
            </View>
          </View>
        </View>

        <View
          class={
            props.narrow ? "relative gap-2.5 px-3 py-8" : "relative flex-row flex-wrap items-stretch gap-3 px-4 py-8"
          }
        >
          {props.children}
        </View>
      </Surface>
    </View>
  );
}

export function MaterialLabSection(props: { narrow: boolean; appearance: "light" | "dark" }) {
  return (
    <Surface layer="content" class="p-(--space-container)">
      <View class="gap-4">
        <View class="gap-0.5">
          <Text role="title" headingLevel={2}>
            09 · Material & Optical Glass Lab
          </Text>
          <Text role="caption" mono tabular tone="muted">
            Host: {platform.os} {platform.version} · Shader: {shadersAvailable() ? "GPU WGSL" : "Off"} · Window
            backdrop: {windowBackdrop()}
          </Text>
        </View>

        {/* A. Theme-driven <Surface> layers */}
        <MaterialStage
          narrow={props.narrow}
          label="THEME <Surface> LAYERS — FOLLOWS ACTIVE THEME (SHELL UI GLASS / APPLE SYSTEM / WINUI & M3 SOLID)"
        >
          <View class={props.narrow ? "w-full" : "min-w-44 flex-1"}>
            <Surface layer="content" radius="modal" class="p-3">
              <View class="gap-1">
                <View class="flex-row items-center justify-between gap-1">
                  <Text role="label">Content</Text>
                  <Badge tone="neutral" label="solid" />
                </View>
                <Text role="caption" tone="muted">
                  Opaque reading card
                </Text>
              </View>
            </Surface>
          </View>
          <View class={props.narrow ? "w-full" : "min-w-44 flex-1"}>
            <Surface variant="inset" radius="modal" class="p-3">
              <View class="gap-1">
                <View class="flex-row items-center justify-between gap-1">
                  <Text role="label">Inset</Text>
                  <Badge tone="neutral" label="inset" />
                </View>
                <Text role="caption" tone="muted">
                  Recessed muted well
                </Text>
              </View>
            </Surface>
          </View>
          <View class={props.narrow ? "w-full" : "min-w-44 flex-1"}>
            <Surface layer="chrome" radius="modal" bordered class="p-3">
              <View class="gap-1">
                <View class="flex-row items-center justify-between gap-1">
                  <Text role="label">Chrome</Text>
                  <Badge tone="success" label="bar" />
                </View>
                <Text role="caption" tone="muted">
                  Toolbar & sidebar plane
                </Text>
              </View>
            </Surface>
          </View>
          <View class={props.narrow ? "w-full" : "min-w-44 flex-1"}>
            <Surface layer="float" glass="clear" interactive radius="modal" class="p-3">
              <View class="gap-1">
                <View class="flex-row items-center justify-between gap-1">
                  <Text role="label">Float · Clear</Text>
                  <Badge tone="accent" label="clear" />
                </View>
                <Text role="caption" tone="muted">
                  Ultra-clear liquid lens
                </Text>
              </View>
            </Surface>
          </View>
          <View class={props.narrow ? "w-full" : "min-w-44 flex-1"}>
            <Surface layer="modal" radius="modal" class="p-3">
              <View class="gap-1">
                <View class="flex-row items-center justify-between gap-1">
                  <Text role="label">Modal</Text>
                  <Badge tone="info" label="frosted" />
                </View>
                <Text role="caption" tone="muted">
                  Dialog & sheet frost
                </Text>
              </View>
            </Surface>
          </View>
        </MaterialStage>

        {/* B. Custom self-drawn WGSL Optical Glass */}
        <MaterialStage
          narrow={props.narrow}
          label="CUSTOM SELF-DRAWN WGSL SHADER (OPTICAL_GLASS_WGSL · 36-TAP VOGEL GAUSSIAN + IGN + ROUNDED SDF REFRACT)"
        >
          <Each of={WGSL_PRESETS} key={(p) => p.key}>
            {(p) => (
              <View class={props.narrow ? "w-full" : "min-w-52 flex-1"}>
                <If
                  when={shadersAvailable()}
                  else={
                    <Surface layer="float" solid radius="modal" class="p-3">
                      <Text role="caption" tone="muted">
                        GPU Shader unavailable on this host
                      </Text>
                    </Surface>
                  }
                >
                  <Shader
                    source={OPTICAL_GLASS_WGSL}
                    paused
                    uniforms={{
                      tint: readToken("glass-tint"),
                      rim: readToken("glass-rim"),
                      blur: p().blur,
                      saturate: props.appearance === "dark" ? p().darkSat : p().lightSat,
                      tint_scale: p().tintScale,
                      refract: p().refract,
                    }}
                    class="border-glass-rim overflow-hidden rounded-(--dialog-radius) border-(length:--stroke-hairline) p-3"
                    style={{
                      borderCurve: "continuous",
                      boxShadow:
                        props.appearance === "dark"
                          ? "inset 0 1px 0 oklch(1 0 0 / 0.24), inset 0 -1px 0 oklch(1 0 0 / 0.08)"
                          : "inset 0 1px 0 oklch(1 0 0 / 0.9), inset 0 -1px 0 oklch(1 0 0 / 0.36)",
                    }}
                  >
                    <View class="gap-1">
                      <View class="flex-row items-center justify-between gap-1">
                        <Text role="label">{p().title}</Text>
                        <Badge tone="accent" label={p().key} />
                      </View>
                      <Text role="caption" mono tone="muted">
                        {p().detail}
                      </Text>
                    </View>
                  </Shader>
                </If>
              </View>
            )}
          </Each>
        </MaterialStage>

        {/* C. Native system materials available on the current host */}
        <View class="gap-3">
          <MaterialStage
            narrow={props.narrow}
            label="SYSTEM LIQUID GLASS — NSH glassEffect (iOS 26+ / macOS 26+ / Android 13+; interactive on macOS 27+)"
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
                        <Text role="label" mono numberOfLines={1}>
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
                      style={{ borderCurve: "continuous", backdropFilter: "blur(30px)" }}
                    >
                      <View class="gap-0.5">
                        <Text role="label" mono numberOfLines={1}>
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
            <MaterialStage
              narrow={props.narrow}
              label="WINDOWS SYSTEM BACKDROP — windows.backdrop (blur) + Window Mica"
            >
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

        {/* D. Generic CSS backdropFilter baseline */}
        <MaterialStage
          narrow={props.narrow}
          label="CROSS-PLATFORM CSS BACKDROP FILTER — backdropFilter: blur() + glass-tint"
        >
          <Each of={CSS_BLUR_PRESETS} key={(c) => c.key}>
            {(c) => (
              <View class={props.narrow ? "w-full" : "min-w-52 flex-1"}>
                <View
                  class="border-glass-rim overflow-hidden rounded-(--dialog-radius) border-(length:--stroke-hairline) p-3"
                  style={{
                    borderCurve: "continuous",
                    backgroundColor: readToken("glass-tint"),
                    backdropFilter: c().filter,
                  }}
                >
                  <View class="gap-1">
                    <View class="flex-row items-center justify-between gap-1">
                      <Text role="label" mono>
                        {c().title}
                      </Text>
                      <Badge tone="neutral" label="css" />
                    </View>
                    <Text role="caption" tone="muted">
                      {c().detail}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </Each>
        </MaterialStage>
      </View>
    </Surface>
  );
}
