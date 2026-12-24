// Gallery Section 11 · System materials: what the operating system draws by itself, with no ui material in between. The
// reference that Section 10 is compared with. Each host shows its own effects only.

import { type BackdropMaterial, type MacOsBackdropMaterial, platform, token, View } from "nsh";
import { Card, Text, windowBackdrop } from "xshell-ui";
import { type MaterialPath, supportsCssBlur, supportsNativeGlass } from "xshell-ui/theme";

import { BackendBadge } from "./BackendBadge";
import { MaterialStage } from "./MaterialStage";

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

/** The macOS materials that ui falls back to. */
const MACOS_MATERIALS: readonly { key: MacOsBackdropMaterial; detail: string }[] = [
  { key: "titlebar", detail: "Window title bar" },
  { key: "headerView", detail: "Top chrome / toolbar" },
  { key: "sidebar", detail: "Navigation sidebar" },
  { key: "menu", detail: "Menu" },
  { key: "popover", detail: "Floating popover" },
  { key: "toolTip", detail: "Tooltip" },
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

/** What draws a bare `glassEffect` + `backdropFilter` view here, outside the library's material resolver. */
function rawGlassPath(): MaterialPath {
  if (platform.idiom === "terminal") return "solid";
  if (supportsNativeGlass(platform)) return "native";
  return supportsCssBlur(platform) ? "css" : "solid";
}

const rawFallbackDetail = (path: MaterialPath, filter: string) =>
  path === "css" ? `No glassEffect here · backdropFilter: ${filter}` : "No glassEffect or backdropFilter here";

/** Section 11: the host's own glass and backdrops. */
export function SystemMaterialsSection(props: { narrow: boolean; appearance: "light" | "dark" }) {
  const rawPath = rawGlassPath();
  return (
    <Card class="p-(--space-container)">
      <View class="gap-4">
        <View class="gap-0.5">
          <Text role="title" headingLevel={2}>
            11 · System Materials: Liquid Glass · Backdrops
          </Text>
          <Text role="caption" mono tabular tone="muted">
            Host: {platform.os} {platform.version} · Window backdrop: {windowBackdrop()} · Mode: {props.appearance}
          </Text>
        </View>
        <MaterialStage
          narrow={props.narrow}
          label="LIQUID GLASS — glassEffect (iOS 26+ / macOS 26+ / Android 13+; interactive on macOS 27+)"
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
    </Card>
  );
}
