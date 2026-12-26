// The gallery: App X Shell design system workbench displaying all 24 atoms and 6 overlays
// under a floating glass preferences bar in three rows: brand, material, and how the app adapts to its user.

import { batch, effect, mount, platform, Scroll, signal, untracked, View, windowSize } from "nsh";
import { TitleBar } from "nsh/base";
import { currentWindow, isAvailable as desktopAvailable, titleBar } from "nsh/desktop";
import { Icon as TabBarIcon, isAvailable as mobileAvailable, TabBar } from "nsh/mobile";
import {
  applyPreferences,
  Badge,
  Bar,
  type BaseMaterial,
  type GlassStyle,
  hasNativeControlHost,
  Icon,
  type MotionPreference,
  registerNativeControls,
  SegmentedControl,
  type SegmentedItem,
  Slider,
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
import { SystemMaterialsSection } from "./sections/SystemMaterialsSection";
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
const PRODUCTS: Record<"neutral" | "dsh" | "browser" | "notes", { label: string; accent?: Accent }> = {
  neutral: { label: "Default", accent: undefined },
  dsh: {
    label: "DSH",
    accent: { light: "oklch(0.5915 0.2202 269.602)", dark: "oklch(0.6938 0.1604 272.175)" },
  },
  browser: {
    label: "Browser",
    accent: { light: "oklch(0.5876 0.1389 241.966)", dark: "oklch(0.7535 0.139 232.661)" },
  },
  notes: {
    label: "Notes",
    accent: { light: "oklch(0.6034 0.1281 71.378)", dark: "oklch(0.8077 0.1478 79.739)" },
  },
};
type ProductKey = keyof typeof PRODUCTS;

const MOBILE_SECTIONS = [
  { id: "all", title: "All", symbol: "square.grid.2x2" },
  { id: "controls", title: "Controls", symbol: "slider.horizontal.3" },
  { id: "inputs", title: "Inputs", symbol: "rectangle.and.pencil.and.ellipsis" },
  { id: "display", title: "Display", symbol: "sparkles" },
] as const;

/** One labeled choice in the preferences bar. A narrow window has no room for a label beside more than three items. */
function Choice<T extends string>(props: {
  label: string;
  testID: string;
  narrow: boolean;
  items: readonly SegmentedItem<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  const stacked = () => props.narrow && props.items.length > 3;
  return (
    <View class={stacked() ? "gap-1" : "flex-row items-center gap-2"}>
      <Text role="caption" tone="muted" class={props.narrow && !stacked() ? "w-20" : undefined}>
        {props.label}
      </Text>
      <SegmentedControl
        testID={props.testID}
        accessibilityLabel={props.label}
        native={false}
        fill={props.narrow}
        class={props.narrow && !stacked() ? "min-w-0 flex-1" : undefined}
        items={props.items}
        value={props.value}
        disabled={props.disabled}
        onChange={({ value }) => props.onChange(value)}
      />
    </View>
  );
}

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
  const glassStyle = signal<GlassStyle>("lens");
  /** Thickness of every material, in percent; 50 is the calibrated look. */
  const intensity = signal(50);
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
          style: glassStyle(),
          intensity: intensity() / 100,
        },
      },
      { nativeControls: nativeControls() },
    );
  };
  /** Writes one preference and applies them all. */
  const choose =
    <T,>(preference: { set: (value: T) => void }) =>
    (value: T) => {
      batch(() => {
        preference.set(value);
        apply();
      });
    };
  /** Whether materials are drawn at all; the material controls do nothing without them. */
  const translucent = () => transparency() && !highContrast();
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

  /** Always in reach, also with the phone's controls folded, so the materials stay in view while it moves. */
  const IntensitySlider = () => (
    <View class="min-w-64 flex-1 flex-row items-center gap-2">
      <Text role="caption" tone="muted">
        Intensity
      </Text>
      <View class="min-w-0 flex-1">
        <Slider
          testID="nav-intensity"
          accessibilityLabel="Material intensity"
          min={0}
          max={100}
          step={0.1}
          value={intensity()}
          disabled={!translucent()}
          valueVisible
          formatValue={(v) => `${Math.round(v)}%`}
          onChange={({ value }) => choose(intensity)(value)}
        />
      </View>
    </View>
  );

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

          <If when={showSection("glass")}>
            <SystemMaterialsSection narrow={isNarrow()} appearance={appearance()} />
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

      {/* FLOATING PREFERENCES BAR */}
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
          <View class={isNarrow() ? "gap-2.5 px-1" : "gap-2.5 px-2"}>
            <If when={isNarrow()}>
              <View class="flex-row items-center justify-between gap-2">
                <View class="min-w-0 flex-1 flex-row items-center gap-1.5 overflow-hidden">
                  <Text role="title" headingLevel={1} numberOfLines={1}>
                    App X Shell
                  </Text>
                  <Badge testID="nav-theme-badge" tone="accent" label={THEMES[theme()].label} />
                </View>
                <Toggle
                  testID="nav-mobile-controls"
                  label="Controls"
                  pressed={mobileControlsOpen()}
                  onChange={({ pressed }) => mobileControlsOpen.set(pressed)}
                  icon={<Icon name="settings" size={14} tone={mobileControlsOpen() ? "accent" : "muted"} />}
                />
              </View>
              <View class="flex-row">
                <IntensitySlider />
              </View>
            </If>
            <If when={!isNarrow() || mobileControlsOpen()}>
              {/* Brand: what the app looks like */}
              <View class={isNarrow() ? "gap-2.5" : "flex-row flex-wrap items-center gap-x-5 gap-y-2"}>
                <If when={!isNarrow()}>
                  <Text role="title" headingLevel={1} numberOfLines={1} class="shrink-0 grow">
                    App X Shell
                  </Text>
                </If>
                <Choice
                  label="Theme"
                  testID="nav-theme"
                  narrow={isNarrow()}
                  items={[
                    { value: "shellui", label: "Shell UI" },
                    { value: "apple", label: "Apple" },
                    { value: "winui", label: "WinUI" },
                    { value: "material", label: "Material" },
                  ]}
                  value={theme()}
                  onChange={choose(theme)}
                />
                <Choice
                  label="Product"
                  testID="nav-product"
                  narrow={isNarrow()}
                  items={[
                    { value: "neutral", label: "Default" },
                    { value: "dsh", label: "DSH" },
                    { value: "browser", label: "Browser" },
                    { value: "notes", label: "Notes" },
                  ]}
                  value={product()}
                  onChange={choose(product)}
                />
                <Choice
                  label="Appearance"
                  testID="nav-appearance"
                  narrow={isNarrow()}
                  items={[
                    { value: "light", label: "Light" },
                    { value: "dark", label: "Dark" },
                  ]}
                  value={appearance()}
                  onChange={choose(appearance)}
                />
              </View>
              {/* Material: what every translucent part of the page is drawn with */}
              <View class={isNarrow() ? "gap-2.5" : "flex-row flex-wrap items-center gap-x-5 gap-y-2"}>
                <If when={!isNarrow()}>
                  <IntensitySlider />
                </If>
                <Choice
                  label="Glass"
                  testID="nav-base"
                  narrow={isNarrow()}
                  items={[
                    { value: "glass", label: "Regular" },
                    { value: "glass-clear", label: "Clear" },
                  ]}
                  value={baseMaterial()}
                  onChange={choose(baseMaterial)}
                  disabled={!translucent()}
                />
                <Choice
                  label="Style"
                  testID="nav-glass-style"
                  narrow={isNarrow()}
                  items={[
                    { value: "crystal", label: "Crystal" },
                    { value: "lens", label: "Lens" },
                    { value: "glaze", label: "Glaze" },
                  ]}
                  value={glassStyle()}
                  onChange={choose(glassStyle)}
                  disabled={!translucent()}
                />
                <Switch
                  testID="nav-transparency"
                  native={false}
                  label="Transparency"
                  checked={transparency()}
                  onChange={({ checked }) => choose(transparency)(checked)}
                />
              </View>
              {/* Adaptation: how the app fits its device and its user */}
              <View class={isNarrow() ? "gap-2.5" : "flex-row flex-wrap items-center gap-x-5 gap-y-2"}>
                <Choice
                  label="Input"
                  testID="nav-density"
                  narrow={isNarrow()}
                  items={[
                    { value: "desktop", label: "Pointer" },
                    { value: "mobile", label: "Touch" },
                  ]}
                  value={density()}
                  onChange={choose(density)}
                />
                <Choice
                  label="Motion"
                  testID="nav-motion"
                  narrow={isNarrow()}
                  items={[
                    { value: "full", label: "Full" },
                    { value: "reduced", label: "Reduced" },
                    { value: "none", label: "None" },
                  ]}
                  value={motionPref()}
                  onChange={choose(motionPref)}
                />
                <Choice
                  label="Locale"
                  testID="nav-locale"
                  narrow={isNarrow()}
                  items={[
                    { value: "system", label: "Auto" },
                    { value: "zh-CN", label: "zh-CN" },
                    { value: "en-US", label: "en-US" },
                  ]}
                  value={localePref()}
                  onChange={choose(localePref)}
                />
                <Switch
                  testID="nav-contrast"
                  native={false}
                  label="High contrast"
                  checked={highContrast()}
                  onChange={({ checked }) => choose(highContrast)(checked)}
                />
                <If when={supportsNativeControls()}>
                  <Switch
                    testID="nav-native"
                    native={false}
                    label="Native OS controls"
                    checked={nativeControls()}
                    onChange={({ checked }) => choose(nativeControls)(checked)}
                  />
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
