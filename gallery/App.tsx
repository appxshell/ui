// The gallery: App X Shell design system workbench displaying all 24 atoms and 6 overlays
// under a floating glass preferences bar (Theme · Appearance · Product · Density · Contrast · Motion · Glass · Locale).

import { batch, effect, mount, platform, Scroll, signal, untracked, View, windowSize } from "nsh";
import { TitleBar } from "nsh/base";
import { currentWindow, isAvailable as desktopAvailable, titleBar } from "nsh/desktop";
import { Icon as TabBarIcon, isAvailable as mobileAvailable, TabBar } from "nsh/mobile";
import {
  applyPreferences,
  Badge,
  Bar,
  type BaseMaterial,
  hasNativeControlHost,
  Icon,
  type MaterialIntensity,
  type MotionPreference,
  registerNativeControls,
  SegmentedControl,
  Switch,
  Text,
  ToastViewport,
  Toggle,
  windowBackdrop,
} from "xshell-ui";
import type { Accent } from "xshell-ui/theme";
import apple from "xshell-ui/themes/apple";
import material from "xshell-ui/themes/material";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

import { ActionsNavigationSection } from "./sections/ActionsNavigationSection";
import { FeedbackDisplaySection } from "./sections/FeedbackDisplaySection";
import { ChoicesSection, InputsSection } from "./sections/FormsInputsSection";
import { MaterialLabSection } from "./sections/MaterialLabSection";
import { GalleryModals, OverlaysSection } from "./sections/OverlaysSection";
import { ThemeMaterialsSection } from "./sections/ThemeMaterialsSection";

if ((platform.os === "ios" || platform.os === "android") && platform.idiom !== "terminal") {
  void import("nsh-system-controls")
    .then((mod) => {
      if (mod && typeof mod.Switch === "function") registerNativeControls(mod);
    })
    .catch(() => {
      // Simulator or target without linked nsh-system-controls falls back to drawn controls.
    });
}

const THEMES = {
  shellui: { label: "Shell UI", file: shellUi },
  apple: { label: "Apple", file: apple },
  winui: { label: "WinUI", file: winui },
  material: { label: "Material", file: material },
} as const;
type ThemeKey = keyof typeof THEMES;
type AppearanceKey = "light" | "dark";
type DensityKey = "desktop" | "mobile";
type LocaleKey = "system" | "zh-CN" | "en-US";

/** Product lines strictly override only the primary accent hue; structure, surface and glass stay the theme's. */
const PRODUCTS: Record<"neutral" | "dsh" | "link" | "ops", { label: string; accent?: Accent }> = {
  neutral: { label: "Default", accent: undefined },
  dsh: {
    label: "DSH",
    accent: { light: "oklch(0.5915 0.2202 269.602)", dark: "oklch(0.6938 0.1604 272.175)" },
  },
  link: {
    label: "Link",
    accent: { light: "oklch(0.55 0.145 178)", dark: "oklch(0.72 0.13 178)" },
  },
  ops: {
    label: "Ops",
    accent: { light: "oklch(0.58 0.185 45)", dark: "oklch(0.74 0.155 52)" },
  },
};
type ProductKey = keyof typeof PRODUCTS;

const MOBILE_SECTIONS = [
  { id: "all", title: "All", symbol: "square.grid.2x2" },
  { id: "controls", title: "Controls", symbol: "slider.horizontal.3" },
  { id: "inputs", title: "Inputs", symbol: "rectangle.and.pencil.and.ellipsis" },
  { id: "display", title: "Display", symbol: "sparkles" },
] as const;

function App() {
  if ((platform.os === "macos" || platform.os === "windows") && desktopAvailable) {
    const win = currentWindow();
    let lastBackdrop: string | null = null;
    effect(() => {
      const next = windowBackdrop();
      if (next !== lastBackdrop) {
        lastBackdrop = next;
        win.set({ backdrop: next });
      }
    });
  }

  const isPhoneDevice = platform.idiom === "phone" || platform.idiom === "pad";
  const theme = signal<ThemeKey>("shellui");
  const appearance = signal<AppearanceKey>("light");
  const product = signal<ProductKey>("neutral");
  const density = signal<DensityKey>(isPhoneDevice ? "mobile" : "desktop");
  const highContrast = signal(false);
  const nativeControls = signal(true);
  const motionPref = signal<Exclude<MotionPreference, "system">>("full");
  const transparency = signal(true);
  const baseMaterial = signal<BaseMaterial>("glass");
  const intensity = signal<MaterialIntensity>("regular");
  const localePref = signal<LocaleKey>("system");
  const supportsNativeControls = () =>
    hasNativeControlHost() &&
    ((platform.os === "ios" && theme() === "apple") || (platform.os === "android" && theme() === "material"));
  const mobileControlsOpen = signal(false);
  const mobileTab = signal(0);
  const headerHeight = signal(isPhoneDevice ? 72 : 148);

  // Shared state across Choices + Overlays sections
  const transport = signal<"direct" | "relay" | "tor">("direct");
  const dialogOpen = signal(false);
  const alertOpen = signal(false);
  const sheetSide = signal<"bottom" | "top" | "left" | "right">("right");
  const sheetOpen = signal(false);

  const isNarrow = () => windowSize().width < 720;
  const showSection = (group: "glass" | "controls" | "inputs" | "display") => {
    if (!mobileAvailable) return true;
    const idx = mobileTab();
    if (idx === 0) return true;
    if (idx === 1) return group === "controls";
    if (idx === 2) return group === "inputs";
    return group === "glass" || group === "display";
  };

  const apply = () => {
    const productAccent = PRODUCTS[product()].accent;
    applyPreferences(
      {
        appearance: appearance(),
        theme: theme(),
        accent: productAccent ?? "theme",
        locale: localePref(),
        contrast: highContrast() ? "high" : "normal",
        motion: motionPref(),
        density: density() === "mobile" ? "touch" : "comfortable",
        material: {
          enabled: transparency(),
          base: baseMaterial(),
          intensity: intensity(),
        },
      },
      { nativeControls: nativeControls() },
    );
  };
  const applyAppearance = (next: AppearanceKey) => {
    batch(() => {
      appearance.set(next);
      apply();
    });
  };
  untracked(() => {
    apply();
  });

  const overlayControllers = {
    openDialog: () => dialogOpen.set(true),
    openAlert: () => alertOpen.set(true),
    openSheet: (side: "bottom" | "top" | "left" | "right") => {
      sheetSide.set(side);
      sheetOpen.set(true);
    },
  };

  return (
    <View class="bg-layer-base-bg relative min-w-0 flex-1">
      <Scroll
        testID="gallery-scroll"
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        class="w-full flex-1"
        contentClass="w-full min-w-0"
        scrollbarInset={{ top: headerHeight(), bottom: mobileAvailable ? 72 : 0 }}
      >
        <View
          testID="gallery-content"
          class={isNarrow() ? "w-full min-w-0 gap-4 overflow-hidden px-4" : "w-full min-w-0 gap-5 px-6"}
          style={{
            width: "100%",
            maxWidth: "100%",
            paddingTop: headerHeight() + 12,
            paddingBottom: mobileAvailable
              ? "calc(env(safe-area-inset-bottom) + 96px)"
              : "calc(env(safe-area-inset-bottom) + 48px)",
          }}
        >
          <If when={showSection("controls")}>
            <ActionsNavigationSection narrow={isNarrow()} />
          </If>

          <If when={showSection("controls")}>
            <ChoicesSection narrow={isNarrow()} transport={transport()} onTransportChange={(v) => transport.set(v)} />
          </If>

          <If when={showSection("inputs")}>
            <InputsSection narrow={isNarrow()} themeLabel={THEMES[theme()].label} />
          </If>

          <If when={showSection("display")}>
            <FeedbackDisplaySection narrow={isNarrow()} />
          </If>

          <If when={showSection("display")}>
            <OverlaysSection
              transport={transport()}
              onTransportChange={(v) => transport.set(v)}
              controllers={overlayControllers}
            />
          </If>

          <If when={showSection("glass")}>
            <ThemeMaterialsSection narrow={isNarrow()} appearance={appearance()} controllers={overlayControllers} />
          </If>

          <If when={showSection("glass")}>
            <MaterialLabSection narrow={isNarrow()} appearance={appearance()} />
          </If>
        </View>
      </Scroll>

      <GalleryModals
        dialogOpen={dialogOpen()}
        onDialogOpenChange={(v) => dialogOpen.set(v)}
        alertOpen={alertOpen()}
        onAlertOpenChange={(v) => alertOpen.set(v)}
        sheetOpen={sheetOpen()}
        sheetSide={sheetSide()}
        onSheetOpenChange={(v) => sheetOpen.set(v)}
      />

      <ToastViewport placement={isNarrow() ? "topCenter" : "bottomRight"} />

      {/* NATIVE MOBILE TAB BAR */}
      <If when={mobileAvailable}>
        <TabBar
          testID="mobile-tabbar"
          selectedIndex={mobileTab()}
          onChange={(e) => mobileTab.set(e.index)}
          items={MOBILE_SECTIONS.map((s) => ({
            title: s.title,
            icon: <TabBarIcon symbol={s.symbol} />,
          }))}
        />
      </If>

      {/* DESKTOP DRAGGABLE TITLE BAR */}
      <If when={desktopAvailable}>
        <TitleBar
          class="bg-background absolute inset-x-0 top-0 flex-row items-center justify-center"
          style={{ height: Math.max(38, titleBar().height) }}
        >
          <Text role="caption" tone="muted">
            ui.xshell Gallery
          </Text>
        </TitleBar>
      </If>

      {/* FLOATING GLASS TOP BAR: 4-AXIS CONTROLS */}
      <View
        class="absolute inset-x-0 px-3 pb-2"
        style={{
          top: desktopAvailable ? Math.max(38, titleBar().height) : 0,
          paddingTop: desktopAvailable ? 4 : "calc(env(safe-area-inset-top) + 12px)",
        }}
        onLayout={({ bounds }) => {
          const total = bounds.size.height + (desktopAvailable ? Math.max(38, titleBar().height) : 0);
          if (total > 0 && total !== headerHeight()) {
            headerHeight.set(total);
          }
        }}
      >
        <Bar placement="floating" class="p-(--space-control-x)">
          <View class={isNarrow() ? "gap-2 px-1" : "gap-2 px-2"}>
            <View
              class={
                isNarrow()
                  ? "flex-row items-center justify-between gap-2"
                  : "flex-row flex-wrap items-center justify-between gap-2"
              }
            >
              <View class="min-w-0 flex-1 flex-row items-center gap-1.5 overflow-hidden">
                <Text role="title" headingLevel={1} numberOfLines={1}>
                  App X Shell
                </Text>
                <Badge testID="nav-theme-badge" tone="accent" label={THEMES[theme()].label} />
                <If when={!isNarrow()}>
                  <Badge tone="info" label={density() === "mobile" ? "Mobile · Touch" : "Desktop · Pointer"} />
                </If>
                <If when={!isNarrow() && product() !== "neutral"}>
                  <Badge tone="neutral" label={PRODUCTS[product()].label + " Shell"} />
                </If>
              </View>
              <If
                when={isNarrow()}
                else={
                  <View class="flex-row items-center gap-4">
                    <SegmentedControl
                      testID="nav-density"
                      native={false}
                      items={[
                        { value: "desktop", label: "Desktop" },
                        { value: "mobile", label: "Mobile" },
                      ]}
                      value={density()}
                      onChange={({ value: v }) => {
                        batch(() => {
                          density.set(v);
                          apply();
                        });
                      }}
                    />
                    <Switch
                      testID="nav-transparency"
                      native={false}
                      label="Transparency"
                      checked={transparency()}
                      onChange={({ checked: v }) => {
                        batch(() => {
                          transparency.set(v);
                          apply();
                        });
                      }}
                    />
                    <Switch
                      testID="nav-contrast"
                      native={false}
                      label="High contrast"
                      checked={highContrast()}
                      onChange={({ checked: v }) => {
                        batch(() => {
                          highContrast.set(v);
                          apply();
                        });
                      }}
                    />
                  </View>
                }
              >
                <View class="shrink-0 flex-row items-center">
                  <Toggle
                    testID="nav-mobile-controls"
                    label="Controls"
                    pressed={mobileControlsOpen()}
                    onChange={({ pressed: v }) => mobileControlsOpen.set(v)}
                    icon={<Icon name="settings" size={14} tone={mobileControlsOpen() ? "accent" : "muted"} />}
                  />
                </View>
              </If>
            </View>

            <If when={!isNarrow() || mobileControlsOpen()}>
              <View class={isNarrow() ? "gap-2.5 pt-1" : "flex-row flex-wrap items-center gap-4"}>
                <View class={isNarrow() ? "gap-1" : "flex-row items-center gap-2"}>
                  <Text role="caption" tone="muted">
                    THEME
                  </Text>
                  <SegmentedControl
                    testID="nav-theme"
                    native={false}
                    fill={isNarrow()}
                    items={[
                      { value: "shellui", label: "Shell UI" },
                      { value: "apple", label: "Apple" },
                      { value: "winui", label: "WinUI" },
                      { value: "material", label: "Material" },
                    ]}
                    value={theme()}
                    onChange={({ value: v }) => {
                      batch(() => {
                        theme.set(v);
                        apply();
                      });
                    }}
                  />
                </View>

                <View class={isNarrow() ? "gap-1" : "flex-row items-center gap-2"}>
                  <Text role="caption" tone="muted">
                    APPEARANCE
                  </Text>
                  <SegmentedControl
                    testID="nav-appearance"
                    native={false}
                    fill={isNarrow()}
                    items={[
                      { value: "light", label: "Light" },
                      { value: "dark", label: "Dark" },
                    ]}
                    value={appearance()}
                    onChange={({ value: v }) => {
                      applyAppearance(v);
                    }}
                  />
                </View>

                <View class={isNarrow() ? "gap-1" : "flex-row items-center gap-2"}>
                  <Text role="caption" tone="muted">
                    PRODUCT
                  </Text>
                  <SegmentedControl
                    testID="nav-product"
                    native={false}
                    fill={isNarrow()}
                    items={[
                      { value: "neutral", label: "Default" },
                      { value: "dsh", label: "DSH" },
                      { value: "link", label: "Link" },
                      { value: "ops", label: "Ops" },
                    ]}
                    value={product()}
                    onChange={({ value: v }) => {
                      batch(() => {
                        product.set(v);
                        apply();
                      });
                    }}
                  />
                </View>

                <View class={isNarrow() ? "gap-1" : "flex-row items-center gap-2"}>
                  <Text role="caption" tone="muted">
                    BASE MATERIAL
                  </Text>
                  <SegmentedControl
                    testID="nav-base"
                    native={false}
                    fill={isNarrow()}
                    items={[
                      { value: "glass", label: "Glass" },
                      { value: "glass-clear", label: "Clear" },
                    ]}
                    value={baseMaterial()}
                    onChange={({ value: v }) => {
                      batch(() => {
                        baseMaterial.set(v);
                        apply();
                      });
                    }}
                  />
                </View>

                <View class={isNarrow() ? "gap-1" : "flex-row items-center gap-2"}>
                  <Text role="caption" tone="muted">
                    INTENSITY
                  </Text>
                  <SegmentedControl
                    testID="nav-intensity"
                    native={false}
                    fill={isNarrow()}
                    items={[
                      { value: "ultraThin", label: "Ultra" },
                      { value: "thin", label: "Thin" },
                      { value: "regular", label: "Regular" },
                      { value: "thick", label: "Thick" },
                    ]}
                    value={intensity()}
                    onChange={({ value: v }) => {
                      batch(() => {
                        intensity.set(v);
                        apply();
                      });
                    }}
                  />
                </View>

                <View class={isNarrow() ? "gap-1" : "flex-row items-center gap-2"}>
                  <Text role="caption" tone="muted">
                    MOTION
                  </Text>
                  <SegmentedControl
                    testID="nav-motion"
                    native={false}
                    fill={isNarrow()}
                    items={[
                      { value: "full", label: "Full" },
                      { value: "reduced", label: "Reduced" },
                      { value: "none", label: "None" },
                    ]}
                    value={motionPref()}
                    onChange={({ value: v }) => {
                      batch(() => {
                        motionPref.set(v);
                        apply();
                      });
                    }}
                  />
                </View>

                <View class={isNarrow() ? "gap-1" : "flex-row items-center gap-2"}>
                  <Text role="caption" tone="muted">
                    LOCALE
                  </Text>
                  <SegmentedControl
                    testID="nav-locale"
                    native={false}
                    fill={isNarrow()}
                    items={[
                      { value: "system", label: "Auto" },
                      { value: "zh-CN", label: "zh-CN" },
                      { value: "en-US", label: "en-US" },
                    ]}
                    value={localePref()}
                    onChange={({ value: v }) => {
                      batch(() => {
                        localePref.set(v);
                        apply();
                      });
                    }}
                  />
                </View>

                <If when={isNarrow()}>
                  <View class="flex-row flex-wrap items-center justify-between gap-3 pt-1">
                    <SegmentedControl
                      testID="nav-density"
                      native={false}
                      items={[
                        { value: "desktop", label: "Pointer" },
                        { value: "mobile", label: "Touch" },
                      ]}
                      value={density()}
                      onChange={({ value: v }) => {
                        batch(() => {
                          density.set(v);
                          apply();
                        });
                      }}
                    />
                    <Switch
                      testID="nav-transparency"
                      native={false}
                      label="Glass"
                      checked={transparency()}
                      onChange={({ checked: v }) => {
                        batch(() => {
                          transparency.set(v);
                          apply();
                        });
                      }}
                    />
                    <Switch
                      testID="nav-contrast"
                      native={false}
                      label="Contrast"
                      checked={highContrast()}
                      onChange={({ checked: v }) => {
                        batch(() => {
                          highContrast.set(v);
                          apply();
                        });
                      }}
                    />
                    <If when={supportsNativeControls()}>
                      <Switch
                        testID="nav-native"
                        native={false}
                        label="Native OS controls"
                        checked={nativeControls()}
                        onChange={({ checked: v }) => {
                          batch(() => {
                            nativeControls.set(v);
                            apply();
                          });
                        }}
                      />
                    </If>
                  </View>
                </If>
              </View>
            </If>
          </View>
        </Bar>
      </View>
    </View>
  );
}

mount(App);
