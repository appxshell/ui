// Gallery Section 09 · Materials: the theme's layers and controls on pictures, a Panel to adjust, every named material on
// every backend, and what the operating system draws by itself. One of the gallery files the gate lets import
// components/core, because it draws with the internal MaterialView.

import {
  type BackdropMaterial,
  computed,
  type JSX,
  type MacOsBackdropMaterial,
  platform,
  shadersAvailable,
  signal,
  View,
  type ViewProps,
} from "nsh";
import {
  Badge,
  Button,
  Card,
  MATERIAL_PRESETS,
  type MaterialPreset,
  MaterialScope,
  Panel,
  ProgressiveBlur,
  Text,
  windowBackdrop,
} from "xshell-ui";
import { type MaterialPath, supportsNativeGlass } from "xshell-ui/theme";

import {
  cx,
  InsideTranslucent,
  type MaterialBackend,
  MaterialView,
  resolveSurface,
  surfaceCornerRadius,
  type SurfaceRender,
} from "../../components/core";
import { GlassControls } from "./GlassControls";
import { PanelPlayground } from "./PanelPlayground";
import { Plate } from "./Plate";
import { Scene } from "./Scene";

type Backend = Exclude<MaterialBackend, "auto">;

const SUMMARIES: Record<MaterialPreset, string> = {
  "glass-clear": "Crystal bezel",
  glass: "Optical glass",
  mist: "Bar fog, lets color through",
  frost: "Dense frost",
  pearl: "Brightest white, soft sheen",
  acrylic: "Windows Acrylic, with grain",
  linen: "Plain cloth, nearly opaque",
  mica: "Windows Mica, a wide wash",
};

/** The three ways ui draws a material, and what each one is. */
const BACKENDS: readonly { key: Backend; title: string; detail: string }[] = [
  { key: "native", title: "Native", detail: "System material, alone, tinted or under a fill" },
  { key: "css", title: "CSS", detail: "backdropFilter, fill and sheen" },
  { key: "shader", title: "WGSL", detail: "ui's shader: lens, dispersion, grain, rim" },
];

const BADGES: Record<MaterialPath, { label: string; tone: "info" | "accent" | "success" | "neutral" }> = {
  native: { label: "native", tone: "info" },
  shader: { label: "wgsl", tone: "accent" },
  css: { label: "css", tone: "success" },
  solid: { label: "solid", tone: "neutral" },
};

/** Names the backend that was asked for, and the one drawn instead when this host lacks it (`native → css`). */
function BackendBadge(props: { requested: Backend; path: MaterialPath }) {
  const label = () =>
    props.path === props.requested
      ? BADGES[props.path].label
      : `${BADGES[props.requested].label} → ${BADGES[props.path].label}`;
  return <Badge tone={BADGES[props.path].tone} label={label()} />;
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
    const fill = style.backgroundColor ? ` + fill ${alphaPercent(style.backgroundColor)}%` : "";
    return `glassEffect: "${style.glassEffect}"${tint}${fill}`;
  }
  if (hostProps?.macos?.backdrop) {
    const { material, blending } = hostProps.macos.backdrop;
    const fill = style.backgroundColor ? ` + fill ${alphaPercent(style.backgroundColor)}%` : "";
    return `macos.backdrop: "${material}" (${blending})${fill}`;
  }
  return `ios.backdropMaterial: "${hostProps?.ios?.backdropMaterial}" + ${String(style.backdropFilter)}`;
}

function Part(props: { title: string; detail: string; children: JSX.Element }) {
  return (
    <View class="gap-3">
      <View class="gap-0.5">
        <Text role="label" headingLevel={3}>
          {props.title}
        </Text>
        <Text role="caption" tone="muted">
          {props.detail}
        </Text>
      </View>
      {props.children}
    </View>
  );
}

/** Vivid shapes and text that run under all four edges of a sample, so that blur, tint and bend can be judged. */
function Target(props: { children: JSX.Element }) {
  return (
    <Plate radius="modal" class="relative overflow-hidden px-3.5 py-4">
      <View class="pointer-events-none absolute inset-0 justify-between px-2 py-1">
        <View class="flex-row items-center justify-between">
          <View class="bg-primary size-9 rounded-full" />
          <Text role="caption" mono tabular numberOfLines={1}>
            EDGE 0123 · 顶部压边
          </Text>
          <View class="bg-warning size-8 rounded-(--radius)" />
        </View>
        <View class="-mx-2 flex-row items-center">
          <View class="bg-destructive size-7 rounded-full" />
          <View class="bg-info h-2 flex-1" />
          <View class="bg-success size-7 rounded-full" />
        </View>
        <View class="flex-row items-center justify-between">
          <View class="bg-info size-8 rounded-(--radius)" />
          <Text role="caption" mono tabular numberOfLines={1}>
            AaBbCc · 底部压边
          </Text>
          <View class="bg-primary size-9 rounded-full" />
        </View>
      </View>
      <View class="relative">{props.children}</View>
    </Plate>
  );
}

/** The layers of the active theme in one small window, over a picture. */
function ThemeLayers(props: { narrow: boolean }) {
  return (
    <Scene picture="sunset" class="gap-3">
      <Panel edge="top" class="px-3 py-2">
        <Text role="label">Panel · top edge</Text>
      </Panel>
      <View class={props.narrow ? "gap-3" : "flex-row items-stretch gap-3"}>
        <Panel edge="left" class={props.narrow ? "p-3" : "w-44 p-3"}>
          <Text role="label">Panel · left edge</Text>
        </Panel>
        <Card class="min-w-0 flex-1 p-(--space-container)">
          <Text role="label">Card</Text>
        </Card>
        <View class="min-w-0 flex-1 items-center justify-center">
          <Panel class="px-3 py-2">
            <Text role="label">Panel · floating</Text>
          </Panel>
        </View>
      </View>
      <ProgressiveBlur edge="bottom" radius={20} class="h-16 justify-end">
        <Text role="label">ProgressiveBlur · bottom edge</Text>
      </ProgressiveBlur>
    </Scene>
  );
}

/**
 * One material on one backend, on the float layer's paint and the dialog radius, labeled with what really draws it. Its
 * parameters stand below the target: inside, their length would give each backend another height and another backdrop.
 */
function MaterialSample(props: { preset: MaterialPreset; backend: Backend }) {
  const insideTranslucent = InsideTranslucent();
  const shaderRefused = signal(false);
  const render = computed(() =>
    resolveSurface({
      layer: "float",
      material: props.preset,
      scope: { backend: props.backend },
      cornerRadius: surfaceCornerRadius("modal"),
      nested: insideTranslucent(),
      allowShader: !shaderRefused(),
    }),
  );
  return (
    <View class="gap-1.5">
      <Target>
        <MaterialView
          resolve={() => render()}
          onShaderRefused={() => shaderRefused.set(true)}
          look={(translucent) =>
            cx(
              "h-20 justify-center rounded-(--radius-modal) p-3",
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
            <Text role="caption" tone="muted" numberOfLines={1}>
              {SUMMARIES[props.preset]}
            </Text>
          </View>
        </MaterialView>
      </Target>
      <Text role="caption" mono tone="muted">
        {describeRender(render())}
      </Text>
    </View>
  );
}

/** One cell per backend, side by side; stacked on a narrow window. */
function BackendRow(props: {
  testID?: string;
  narrow: boolean;
  cell: (backend: (typeof BACKENDS)[number]) => JSX.Element;
}) {
  return (
    <View testID={props.testID} class={props.narrow ? "gap-3" : "flex-row gap-3"}>
      <Each of={BACKENDS} key={(b) => b.key}>
        {(b) => <View class={props.narrow ? "w-full" : "min-w-0 flex-1"}>{props.cell(b())}</View>}
      </Each>
    </View>
  );
}

function MaterialMatrix(props: { narrow: boolean }) {
  return (
    <View class="gap-4">
      <BackendRow
        narrow={props.narrow}
        cell={(backend) => (
          <View>
            <Text role="label">{backend.title}</Text>
            <Text role="caption" tone="muted">
              {backend.detail}
            </Text>
          </View>
        )}
      />
      <Each of={MATERIAL_PRESETS} key={(name) => name}>
        {(name) => (
          <BackendRow
            testID={`material-row-${name()}`}
            narrow={props.narrow}
            cell={(backend) => <MaterialSample preset={name()} backend={backend.key} />}
          />
        )}
      </Each>
      <BackendRow
        narrow={props.narrow}
        cell={(backend) => (
          <Target>
            <View class="h-20 flex-row items-center justify-center gap-2">
              <MaterialScope backend={backend.key}>
                <Button testID={`filled-save-${backend.key}`} label="Save" variant="primary" />
                <Button label="Delete" variant="destructive" />
                <Button label="Neutral" />
              </MaterialScope>
            </View>
          </Target>
        )}
      />
    </View>
  );
}

type SystemSample = { name: string; host: Pick<ViewProps, "macos" | "ios" | "windows" | "style"> };

const MACOS_MATERIALS: readonly MacOsBackdropMaterial[] = [
  "titlebar",
  "headerView",
  "sidebar",
  "menu",
  "popover",
  "toolTip",
  "sheet",
  "hudWindow",
  "underWindowBackground",
];
const IOS_MATERIALS: readonly BackdropMaterial[] = ["ultraThin", "thin", "regular", "thick", "chrome"];

/** The effects this host has of its own, with no color of ui's over them. */
function systemSamples(): SystemSample[] {
  const samples: SystemSample[] = supportsNativeGlass(platform)
    ? (["clear", "regular"] as const).map((effect) => ({
        name: `glassEffect: ${effect}`,
        host: { style: { glassEffect: effect } },
      }))
    : [];
  if (platform.os === "macos")
    for (const material of MACOS_MATERIALS)
      samples.push({ name: material, host: { macos: { backdrop: { material, blending: "withinWindow" } } } });
  if (platform.os === "ios")
    for (const material of IOS_MATERIALS)
      samples.push({
        name: material,
        host: { ios: { backdropMaterial: material }, style: { backdropFilter: "blur(30px)" } },
      });
  if (platform.os === "windows") samples.push({ name: "blur", host: { windows: { backdrop: { material: "blur" } } } });
  return samples;
}

function SystemMaterials(props: { narrow: boolean }) {
  return (
    <View class={props.narrow ? "gap-3" : "flex-row flex-wrap gap-3"}>
      <Each of={systemSamples()} key={(sample) => sample.name}>
        {(sample) => (
          <View class={props.narrow ? "w-full" : "min-w-56 flex-1"}>
            <Target>
              <View {...sample().host} class="h-20 justify-center overflow-hidden rounded-(--radius-modal) p-3">
                <Text role="label" mono>
                  {sample().name}
                </Text>
              </View>
            </Target>
          </View>
        )}
      </Each>
    </View>
  );
}

/** Section 09, all at the intensity set in the preferences bar. */
export function MaterialsSection(props: { narrow: boolean }) {
  return (
    <Card class="p-(--space-container)">
      <View class="gap-6">
        <View class="gap-0.5">
          <Text role="title" headingLevel={2}>
            09 · Materials: Layers · Controls · Panel · Backends
          </Text>
          <Text role="caption" mono tabular tone="muted">
            Host: {platform.os} {platform.version} · Shader: {shadersAvailable() ? "WGSL" : "off"} · Window backdrop:{" "}
            {windowBackdrop()}
          </Text>
        </View>
        <Part title="Layers" detail="The theme picks the material of each layer.">
          <ThemeLayers narrow={props.narrow} />
        </Part>
        <Part title="Controls" detail="The controls of the theme, on pictures.">
          <GlassControls />
        </Part>
        <Part title="Panel" detail="Pick a material and set its amounts.">
          <PanelPlayground />
        </Part>
        <Part
          title="Every material on every backend"
          detail="From see-through to nearly opaque, then buttons that carry their variant's color."
        >
          <MaterialMatrix narrow={props.narrow} />
        </Part>
        <If when={systemSamples().length > 0}>
          <Part title="System materials" detail="What this system draws by itself, to compare the native column with.">
            <SystemMaterials narrow={props.narrow} />
          </Part>
        </If>
      </View>
    </Card>
  );
}
