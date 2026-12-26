// Gallery Section 10 · Material lab: every named material on every backend, one row per material.
// For whoever tunes the renderer; apps never see these switches. One of the gallery files the gate lets import
// components/core, because it draws with the internal MaterialView.

import { computed, type JSX, signal, View } from "nsh";
import { Button, Card, type GlassStyle, type MaterialPreset, Switch, Text } from "xshell-ui";
import { isBaseMaterial, isTintedGlass } from "xshell-ui/theme";

import {
  cx,
  InsideTranslucent,
  type MaterialPath,
  MaterialView,
  resolveSurface,
  surfaceCornerRadius,
  type SurfaceRender,
} from "../../components/core";
import { BackendBadge } from "./BackendBadge";

type LabMaterial = {
  readonly key: MaterialPreset;
  /** The style of tinted glass, which is otherwise the app's. */
  readonly style?: GlassStyle;
  readonly summary: string;
};

const BASE_ROWS: readonly LabMaterial[] = [
  { key: "glass-clear", summary: "Crystal bezel · RGB disp" },
  { key: "glass", summary: "Optical glass · 45° rim" },
];

const DERIVED_ROWS: readonly LabMaterial[] = [
  { key: "mist", summary: "Bar fog · lets color through" },
  { key: "linen", summary: "Plain cloth · nearly opaque" },
  { key: "frosted", summary: "Dense modal frost" },
  { key: "pearl", summary: "Brightest white · soft sheen" },
  { key: "acrylic", summary: "Windows Acrylic · grain" },
  { key: "mica", summary: "Windows Mica · wide wash" },
];

const TINTED_ROWS: readonly LabMaterial[] = [
  { key: "glass-tinted", style: "crystal", summary: "Crystal · clear, colored edge" },
  { key: "glass-tinted", style: "lens", summary: "Lens · thick dome, lit from above" },
  { key: "glass-tinted", style: "glaze", summary: "Glaze · glossy, nearly solid" },
];

/** The three ways ui draws a material, and what each one is. */
const BACKENDS: readonly { key: MaterialPath; title: string; detail: string }[] = [
  { key: "native", title: "Native", detail: "System material, alone or under a fill; else tinted glass" },
  { key: "shader", title: "WGSL", detail: "ui's shader: lens, dispersion, grain, rim" },
  { key: "css", title: "CSS", detail: "backdropFilter, fill and sheen" },
];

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

/**
 * Per-card calibrated optical target for Section 10: places identical vivid color blocks, a horizontal ruler bar, and
 * high-contrast text straddling all four edges of every material card so bezel refraction, RGB dispersion, blur, and
 * specular rims can be judged identically across all backends and materials.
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

/**
 * One material on one backend, on the float layer's paint and the dialog radius, labeled with what really draws it. Its
 * parameters stand below the target: inside, their length would give each backend another height and another backdrop.
 */
function MaterialSample(props: {
  preset: MaterialPreset;
  glassStyle?: GlassStyle;
  /** One line on the material, inside the sample. */
  summary: string;
  backend: MaterialPath;
  interactive: boolean;
}) {
  const insideTranslucent = InsideTranslucent();
  const shaderRefused = signal(false);
  const render = computed(() =>
    resolveSurface({
      layer: "float",
      material: { kind: props.preset, backend: props.backend },
      // The lab compares `glass` with `glass-clear`, so the user's choice must not swap one for the other. The derived
      // materials follow it.
      preferredBase: isBaseMaterial(props.preset) ? "glass" : undefined,
      glassStyle: props.glassStyle,
      cornerRadius: surfaceCornerRadius("modal"),
      interactive: props.interactive,
      nested: insideTranslucent(),
      allowShader: !shaderRefused(),
    }),
  );
  /** On tinted glass the text takes the color of the page, as a button's does. */
  const onTintedGlass = () => isTintedGlass(props.preset) && render().path !== "solid";
  return (
    <View class="gap-1.5">
      <MaterialTargetCard>
        <MaterialView
          interactive={props.interactive}
          resolve={() => render()}
          onShaderRefused={() => shaderRefused.set(true)}
          look={(translucent) =>
            cx(
              "h-20 justify-center rounded-(--dialog-radius) p-3",
              translucent
                ? "relative overflow-hidden"
                : "bg-layer-float-bg border-layer-float-border border-(length:--stroke-control)",
            )
          }
        >
          <View class="min-w-0 gap-1">
            <View class="flex-row items-center justify-between gap-2">
              <Text role="label" mono class={cx("min-w-0 flex-1", onTintedGlass() && "text-background")}>
                {props.glassStyle ? `${props.preset} · ${props.glassStyle}` : props.preset}
              </Text>
              <BackendBadge requested={props.backend} path={render().path} solid={onTintedGlass()} />
            </View>
            <Text
              role="caption"
              tone={onTintedGlass() ? undefined : "muted"}
              numberOfLines={1}
              class={onTintedGlass() ? "text-background" : undefined}
            >
              {props.summary}
            </Text>
          </View>
        </MaterialView>
      </MaterialTargetCard>
      <Text role="caption" mono tone="muted">
        {describeRender(render())}
      </Text>
    </View>
  );
}

/**
 * One row per material, in the order of the lists above, with its three backends side by side; stacked on a narrow
 * window.
 */
function MaterialMatrix(props: { materials: readonly LabMaterial[]; interactive: boolean; narrow: boolean }) {
  return (
    <View class="gap-4">
      <If when={!props.narrow}>
        <View class="flex-row gap-3">
          <Each of={BACKENDS} key={(b) => b.key}>
            {(b) => (
              <View class="min-w-0 flex-1">
                <Text role="label">{b().title}</Text>
                <Text role="caption" tone="muted">
                  {b().detail}
                </Text>
              </View>
            )}
          </Each>
        </View>
      </If>
      <Each of={props.materials} key={(m) => m.style ?? m.key}>
        {(m) => (
          <View testID={`material-row-${m().style ?? m().key}`} class={props.narrow ? "gap-3" : "flex-row gap-3"}>
            <Each of={BACKENDS} key={(b) => b.key}>
              {(b) => (
                <View class={props.narrow ? "w-full" : "min-w-0 flex-1"}>
                  <MaterialSample
                    preset={m().key}
                    glassStyle={m().style}
                    summary={m().summary}
                    backend={b().key}
                    interactive={props.interactive}
                  />
                </View>
              )}
            </Each>
          </View>
        )}
      </Each>
    </View>
  );
}

/** Tinted glass as it is used: buttons in the app's glass style, one column per backend. */
function TintedButtonMatrix(props: { narrow: boolean }) {
  return (
    <View testID="tinted-button-matrix" class={props.narrow ? "gap-3" : "flex-row gap-3"}>
      <Each of={BACKENDS} key={(b) => b.key}>
        {(b) => (
          <View class={props.narrow ? "w-full gap-2" : "min-w-0 flex-1 gap-2"}>
            <View class="flex-row flex-wrap items-center gap-2">
              <Button
                testID={`tinted-save-${b().key}`}
                label="Save"
                variant="primary"
                material={{ kind: "glass-tinted", backend: b().key }}
              />
              <Button label="Delete" variant="destructive" material={{ kind: "glass-tinted", backend: b().key }} />
              <Button label="Neutral" material={{ kind: "glass-tinted", backend: b().key }} />
            </View>
          </View>
        )}
      </Each>
    </View>
  );
}

/**
 * Section 10: ui's own materials, the two base ones, the six derived from `glass` and tinted glass in its three styles,
 * all at the intensity set in the preferences bar.
 */
export function MaterialLabSection(props: { narrow: boolean; appearance: "light" | "dark" }) {
  const interactive = signal(false);

  return (
    <Card class="p-(--space-container)">
      <View class="gap-6">
        <View class={props.narrow ? "gap-3" : "flex-row items-center justify-between gap-4"}>
          <View class="min-w-0 gap-0.5">
            <Text role="title" headingLevel={2}>
              10 · Material Lab: Base · Derived · Tinted glass
            </Text>
            <Text role="caption" mono tabular tone="muted">
              {BASE_ROWS.length + DERIVED_ROWS.length + 1} materials · {TINTED_ROWS.length} glass styles × Native · WGSL
              · CSS · Mode: {props.appearance}
            </Text>
          </View>
          <Switch
            testID="material-interactive"
            label="Press feedback"
            checked={interactive()}
            onChange={({ checked }) => interactive.set(checked)}
          />
        </View>

        <View class="gap-4">
          <View class="gap-0.5">
            <Text role="label" headingLevel={3}>
              10.1 Base materials
            </Text>
            <Text role="caption" tone="muted">
              Fitted on native captures from 0% to 100%.
            </Text>
          </View>
          <MaterialMatrix materials={BASE_ROWS} interactive={interactive()} narrow={props.narrow} />
        </View>

        <View class="gap-4">
          <View class="gap-0.5">
            <Text role="label" headingLevel={3}>
              10.2 Materials derived from glass: gray, white and Windows pairs
            </Text>
            <Text role="caption" tone="muted">
              Each is built on the preferred base glass and follows the intensity. Native is the system material it
              copies, a fill over one, or tinted glass; bars and overlays use WGSL on macOS where the system has no
              copy.
            </Text>
          </View>
          <MaterialMatrix materials={DERIVED_ROWS} interactive={interactive()} narrow={props.narrow} />
        </View>

        <View class="gap-4">
          <View class="gap-0.5">
            <Text role="label" headingLevel={3}>
              10.3 Tinted glass, for the button that has to stand out
            </Text>
            <Text role="caption" tone="muted">
              Dark on a light page, light on a dark one. The samples show all three styles in neutral gray. The buttons
              take the product color and the style chosen in the preferences bar.
            </Text>
          </View>
          <MaterialMatrix materials={TINTED_ROWS} interactive={interactive()} narrow={props.narrow} />
          <TintedButtonMatrix narrow={props.narrow} />
        </View>

        <View class="gap-1.5">
          <Text role="label" headingLevel={3}>
            10.4 Solid fallback
          </Text>
          <Text role="caption" tone="muted">
            Every material looks like this under high contrast, with transparency off, nested in another, or in a
            terminal.
          </Text>
          <MaterialSample preset="glass" summary="Layer paint and border" backend="solid" interactive={false} />
        </View>
      </View>
    </Card>
  );
}
