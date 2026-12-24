// Gallery Section 10 · Material lab: every named material on every backend, next to the operating system's own effects.
// For whoever tunes the renderer; apps never see these switches. One of the gallery files the gate lets import
// components/core, because it draws with the internal MaterialView.

import {
  type BackdropMaterial,
  batch,
  computed,
  type JSX,
  type MacOsBackdropMaterial,
  platform,
  signal,
  token,
  View,
} from "nsh";
import {
  Badge,
  Card,
  MATERIAL_INTENSITY_FACTOR,
  type MaterialIntensity,
  type MaterialIntensityValue,
  type MaterialPreset,
  SegmentedControl,
  Slider,
  Text,
} from "xshell-ui";
import { isBaseMaterial, supportsCssBlur, supportsNativeGlass } from "xshell-ui/theme";

import {
  cx,
  InsideTranslucent,
  type MaterialPath,
  MaterialView,
  resolveSurface,
  surfaceCornerRadius,
  type SurfaceRender,
} from "../../components/core";
import { MaterialStage } from "./MaterialStage";

type LabMaterial = { readonly key: MaterialPreset; readonly summary: string };

const BASE_ROWS: readonly LabMaterial[] = [
  { key: "glass-clear", summary: "Crystal bezel · RGB disp" },
  { key: "glass", summary: "Optical glass · 45° rim" },
];

const FIXED_ROWS: readonly LabMaterial[] = [
  { key: "mist", summary: "Bar mist · top/bottom light" },
  { key: "frosted", summary: "Dense modal frost" },
  { key: "acrylic", summary: "Fluent grain + lum" },
  { key: "smoked", summary: "Dimmed contrast OSD" },
  { key: "mica", summary: "Wide wallpaper wash" },
];

const CALIBRATION_PAIRS: readonly { key: "glass-clear" | "glass"; title: string; preset: MaterialPreset }[] = [
  { key: "glass-clear", title: 'glassEffect: "clear"', preset: "glass-clear" },
  { key: "glass", title: 'glassEffect: "regular"', preset: "glass" },
];

const BACKEND_BADGE: Record<MaterialPath, { label: string; tone: "info" | "accent" | "success" | "neutral" }> = {
  native: { label: "native", tone: "info" },
  shader: { label: "wgsl", tone: "accent" },
  css: { label: "css", tone: "success" },
  solid: { label: "solid", tone: "neutral" },
};

const CALIBRATION_BACKENDS: readonly MaterialPath[] = ["native", "shader", "css"];

const INTENSITY_TIERS: readonly { value: MaterialIntensity | "custom"; label: string }[] = [
  { value: "ultraThin", label: "UltraThin" },
  { value: "thin", label: "Thin" },
  { value: "regular", label: "Regular" },
  { value: "thick", label: "Thick" },
];

const BACKEND_ROWS: readonly { key: MaterialPath; label: string }[] = [
  {
    key: "native",
    label:
      "ROW 1 · NATIVE (Liquid Glass glassEffect + glassTintColor for glass-clear/glass/mist/frosted on iOS/macOS 26+ & Android 13+; semantic macOS NSVisualEffectMaterial / iOS UIBlurEffect for acrylic/smoked/mica & earlier OS)",
  },
  {
    key: "shader",
    label: "ROW 2 · WGSL UBER-SHADER (Quarter-circle Bezel + RGB Dispersion + Key/Fill & Along Rim + Press Glow)",
  },
  {
    key: "css",
    label:
      "ROW 3 · PURE CSS BACKEND (Exact backdropFilter + OKLCH maskImage tint-strip on Apple + 135°/180° sheen + multi-layer shadow; never hijacked by NSVisualEffectView)",
  },
  {
    key: "solid",
    label: "ROW 4 · SOLID (High Contrast / Terminal / Nested opaque fallback)",
  },
];

const LIQUID_GLASS_PRESETS = [
  {
    key: "clear",
    title: "glassEffect · clear",
    effect: "clear" as const,
    tinted: false,
    filter: "blur(8px) saturate(165%)",
    detail: "Pure system liquid glass",
  },
  {
    key: "regular",
    title: "glassEffect · regular",
    effect: "regular" as const,
    tinted: true,
    filter: "blur(16px) saturate(155%)",
    detail: "System glass + glass-tint",
  },
  {
    key: "clear-int",
    title: "clear interactive",
    effect: "clear interactive" as const,
    tinted: false,
    filter: "blur(8px) saturate(165%)",
    detail: "Press-reactive clear glass",
  },
  {
    key: "regular-int",
    title: "regular interactive",
    effect: "regular interactive" as const,
    tinted: true,
    filter: "blur(16px) saturate(155%)",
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

/** Names the backend that was asked for, and the one drawn instead when this host lacks it (`native → css`). */
function BackendBadge(props: { requested: MaterialPath; path: MaterialPath }) {
  const label = () =>
    props.path === props.requested
      ? BACKEND_BADGE[props.path].label
      : `${BACKEND_BADGE[props.requested].label} → ${BACKEND_BADGE[props.path].label}`;
  return <Badge tone={BACKEND_BADGE[props.path].tone} label={label()} />;
}

/** Opacity in percent of a resolved color, written `oklch(L C H / A)` or `#rrggbbaa`; opaque when it has no alpha. */
function alphaPercent(color: unknown): number {
  const text = String(color);
  const hex = /^#[\da-f]{6}([\da-f]{2})$/i.exec(text)?.[1];
  const alpha = hex ? Number.parseInt(hex, 16) / 255 : Number.parseFloat(/\/\s*([\d.]+)\s*\)$/.exec(text)?.[1] ?? "1");
  return Math.round(alpha * 100);
}

/** The parameters a sample is drawn with, read from its resolved render so they cannot differ from the picture. */
function describeRender({ path, style, hostProps, shaderUniforms, ...css }: SurfaceRender): string {
  if (path === "solid") return "solid · layer-float-bg + border";
  if (path === "shader") {
    const uniform = (name: string) => Number(shaderUniforms?.[name] ?? 0);
    const parts = [
      `b${uniform("blur")}`,
      `v${alphaPercent(shaderUniforms?.tint)}%`,
      uniform("rim_mode") === 1 ? "along" : "diag",
    ];
    if (uniform("refract") > 0) parts.push(`r${uniform("refract")}`);
    if (uniform("dispersion") > 0) parts.push(`d${uniform("dispersion")}`);
    if (uniform("noise") > 0) parts.push(`n${uniform("noise")}`);
    return `WGSL · ${parts.join(" · ")}`;
  }
  if (path === "css") {
    const { cssBackdropStyle, cssBackdropCoreStyle } = css;
    const parts = [String(cssBackdropStyle?.backdropFilter ?? style.backdropFilter)];
    if (cssBackdropCoreStyle) parts.push(`core ${String(cssBackdropCoreStyle.backdropFilter)}`);
    if (cssBackdropStyle?.maskImage) parts.push("maskImage");
    if (style.backgroundColor) parts.push(`fill ${alphaPercent(style.backgroundColor)}%`);
    return `CSS · ${parts.join(" · ")}`;
  }
  if (style.glassEffect) {
    const tint = style.glassTintColor ? ` + tint(${alphaPercent(style.glassTintColor)}%)` : "";
    return `glassEffect: "${style.glassEffect}"${tint}`;
  }
  if (hostProps?.macos?.backdrop) {
    const { material, blending } = hostProps.macos.backdrop;
    return `macos.backdrop: "${material}" (${blending})`;
  }
  return `ios.backdropMaterial: "${hostProps?.ios?.backdropMaterial}" + ${String(style.backdropFilter)}`;
}

/** What draws a bare `glassEffect` + `backdropFilter` view here, outside the library's material resolver. */
function rawGlassPath(): MaterialPath {
  if (platform.idiom === "terminal") return "solid";
  if (supportsNativeGlass(platform)) return "native";
  return supportsCssBlur(platform) ? "css" : "solid";
}

const rawFallbackDetail = (path: MaterialPath, filter: string) =>
  path === "css" ? `No glassEffect here · backdropFilter: ${filter}` : "No glassEffect or backdropFilter here";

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

/** One material on one backend, on the float layer's paint and the dialog radius, labeled with what really draws it. */
function MaterialSample(props: {
  preset: MaterialPreset;
  backend: MaterialPath;
  /** Read by the base materials only. */
  intensity?: MaterialIntensityValue;
  interactive: boolean;
  summary?: string;
}) {
  const insideTranslucent = InsideTranslucent();
  const shaderRefused = signal(false);
  const render = computed(() =>
    resolveSurface({
      layer: "float",
      material: isBaseMaterial(props.preset)
        ? { kind: props.preset, backend: props.backend, intensity: props.intensity }
        : { kind: props.preset, backend: props.backend },
      // The lab compares `glass` with `glass-clear`, so the user's choice between them must not swap one for the other
      preferredBase: "glass",
      cornerRadius: surfaceCornerRadius("modal"),
      interactive: props.interactive,
      nested: insideTranslucent(),
      allowShader: !shaderRefused(),
    }),
  );
  return (
    <MaterialView
      interactive={props.interactive}
      resolve={() => render()}
      onShaderRefused={() => shaderRefused.set(true)}
      look={(translucent) =>
        cx(
          "rounded-(--dialog-radius) p-3",
          translucent
            ? "relative overflow-hidden"
            : "bg-layer-float-bg border-layer-float-border border-(length:--stroke-control)",
        )
      }
    >
      <View class="min-w-0 gap-1">
        <View class="flex-row items-center justify-between gap-2">
          <Text role="label" mono class="min-w-0 flex-1">
            {props.preset}
          </Text>
          <BackendBadge requested={props.backend} path={render().path} />
        </View>
        <If when={props.summary}>
          <Text role="caption" tone="muted">
            {props.summary}
          </Text>
        </If>
        <Text role="caption" mono tone="muted">
          {describeRender(render())}
        </Text>
      </View>
    </MaterialView>
  );
}

/** The given materials side by side, one row per backend. */
function BackendRows(props: {
  materials: readonly LabMaterial[];
  intensity?: MaterialIntensityValue;
  narrow: boolean;
}) {
  return (
    <Each of={BACKEND_ROWS} key={(row) => row.key}>
      {(row) => (
        <View class="gap-1.5">
          <Text role="caption" tone="muted">
            {row().label}
          </Text>
          <View class={props.narrow ? "gap-2.5" : "flex-row flex-wrap items-stretch gap-3"}>
            <Each of={props.materials} key={(m) => m.key}>
              {(m) => (
                <View class={props.narrow ? "w-full" : "min-w-56 flex-1"}>
                  <MaterialTargetCard>
                    <MaterialSample
                      preset={m().key}
                      backend={row().key}
                      intensity={props.intensity}
                      interactive={row().key !== "solid"}
                      summary={m().summary}
                    />
                  </MaterialTargetCard>
                </View>
              )}
            </Each>
          </View>
        </View>
      )}
    </Each>
  );
}

/** Section 10: the base materials under an intensity slider, then the fixed ones, each on Native, WGSL, CSS and Solid. */
export function MaterialLabSection(props: { narrow: boolean; appearance: "light" | "dark" }) {
  const rawPath = rawGlassPath();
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
            Base: glass-clear · glass · Fixed: mist · frosted · acrylic · smoked · mica · Mode: {props.appearance}
          </Text>
        </View>

        <View class="gap-0.5">
          <Text role="headline" headingLevel={3}>
            Base materials
          </Text>
          <Text role="caption" tone="muted">
            Fitted on native captures from 0% to 100%. The slider below moves them.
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
                    <Each of={CALIBRATION_BACKENDS} key={(b) => b}>
                      {(b) => (
                        <MaterialTargetCard>
                          <MaterialSample
                            preset={pair().preset}
                            backend={b()}
                            intensity={activeIntensity()}
                            interactive={false}
                          />
                        </MaterialTargetCard>
                      )}
                    </Each>
                  </View>
                </View>
              )}
            </Each>
          </View>
        </View>

        <BackendRows materials={BASE_ROWS} intensity={activeIntensity()} narrow={props.narrow} />

        <View class="gap-0.5">
          <Text role="headline" headingLevel={3}>
            Fixed materials
          </Text>
          <Text role="caption" tone="muted">
            One pinned set of values per name. The intensity slider leaves them alone.
          </Text>
        </View>

        <BackendRows materials={FIXED_ROWS} narrow={props.narrow} />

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
                      backdropFilter: p().filter,
                    }}
                  >
                    <View class="gap-1">
                      <View class="flex-row items-center justify-between gap-1">
                        <Text role="label">{p().title}</Text>
                        <BackendBadge requested="native" path={rawPath} />
                      </View>
                      <Text role="caption" tone="muted">
                        {rawPath === "native" ? p().detail : rawFallbackDetail(rawPath, p().filter)}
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
