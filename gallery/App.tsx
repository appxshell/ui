// The gallery: every component of the library, one section to a kind, under a floating bar of preferences in two rows:
// brand, and how the app adapts to its user.

import { batch, mount, platform, Scroll, signal, untracked, View, windowSize } from "nsh";
import { TitleBar } from "nsh/base";
import { isAvailable as desktopAvailable, titleBar } from "nsh/desktop";
import { Icon as TabBarIcon, isAvailable as mobileAvailable, TabBar } from "nsh/mobile";
import {
  applyPreferences,
  Badge,
  type DensityPreference,
  Field,
  FieldLabel,
  hasNativeControlHost,
  Icon,
  type MotionPreference,
  Panel,
  registerNativeControls,
  SegmentedControl,
  type SegmentedItem,
  supportsNativeControls,
  Switch,
  Text,
  ToastViewport,
  Toggle,
} from "xshell-ui";
import type { Accent } from "xshell-ui/theme";
import apple from "xshell-ui/themes/apple";
import material from "xshell-ui/themes/material";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

import { ActionsSection } from "./sections/ActionsSection";
import { ChoicesSection } from "./sections/ChoicesSection";
import { ContentSection } from "./sections/ContentSection";
import { FeedbackSection } from "./sections/FeedbackSection";
import { GlassSection } from "./sections/GlassSection";
import { InputsSection } from "./sections/InputsSection";
import { LayersSection } from "./sections/LayersSection";
import { NavigationSection } from "./sections/NavigationSection";
import { OverlaysSection } from "./sections/OverlaysSection";
import { RecipesSection } from "./sections/RecipesSection";
import { TypeSection } from "./sections/TypeSection";

if (hasNativeControlHost()) {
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
type DensityKey = Exclude<DensityPreference, "auto">;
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
    <Field orientation={stacked() ? "vertical" : "horizontal"} disabled={props.disabled}>
      <FieldLabel class={props.narrow && !stacked() ? "w-20 flex-none" : undefined}>{props.label}</FieldLabel>
      <SegmentedControl
        testID={props.testID}
        native={false}
        fill={props.narrow}
        class={props.narrow && !stacked() ? "min-w-0 flex-1" : undefined}
        items={props.items}
        value={props.value}
        onChange={({ value }) => props.onChange(value)}
      />
    </Field>
  );
}

function App() {
  const isPhoneDevice = platform.idiom === "phone" || platform.idiom === "pad";
  const theme = signal<ThemeKey>("shellui");
  const appearance = signal<AppearanceKey>("light");
  const product = signal<ProductKey>("neutral");
  const density = signal<DensityKey>(isPhoneDevice ? "touch" : "comfortable");
  const highContrast = signal(false);
  const nativeControls = signal(true);
  const motionPref = signal<Exclude<MotionPreference, "system">>("full");
  const localePref = signal<LocaleKey>("system");
  const mobileControlsOpen = signal(false);
  const mobileTab = signal(0);
  const headerHeight = signal(isPhoneDevice ? 72 : 148);
  /** How much of the bottom of the page the tab bar floats over, the home indicator included. */
  const tabBarHeight = signal(0);

  const isNarrow = () => windowSize().width < 720;
  /** On a phone the tab bar shows one group of sections, or all of them. */
  const shows = (group: "controls" | "inputs" | "display") => {
    const chosen = MOBILE_SECTIONS[mobileTab()]?.id;
    return !mobileAvailable || chosen === "all" || chosen === group;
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
        density: density(),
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
  untracked(() => {
    apply();
  });

  return (
    <View class="bg-background relative min-w-0 flex-1">
      <Scroll
        testID="gallery-scroll"
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        class="w-full flex-1"
        contentClass="w-full min-w-0"
        scrollbarInset={{ top: headerHeight(), bottom: tabBarHeight() }}
      >
        <View
          testID="gallery-content"
          class={isNarrow() ? "w-full min-w-0 gap-10 overflow-hidden px-4" : "w-full min-w-0 gap-12 px-6"}
          style={{
            width: "100%",
            maxWidth: "100%",
            paddingTop: headerHeight() + 12,
            // The page runs on under the tab bar, and its last section still scrolls clear of it.
            paddingBottom: mobileAvailable ? tabBarHeight() + 24 : "calc(env(safe-area-inset-bottom) + 48px)",
          }}
        >
          <If when={shows("controls")}>
            <ActionsSection />
            <NavigationSection />
            <ChoicesSection />
          </If>
          <If when={shows("inputs")}>
            <InputsSection />
          </If>
          <If when={shows("display")}>
            <View class={isNarrow() ? "gap-10" : "flex-row items-start gap-6"}>
              <FeedbackSection class={isNarrow() ? undefined : "min-w-0 flex-1"} />
              <TypeSection class={isNarrow() ? undefined : "min-w-0 flex-1"} />
            </View>
            <ContentSection />
            <OverlaysSection />
            <LayersSection narrow={isNarrow()} />
            <GlassSection />
            <RecipesSection />
          </If>
        </View>
      </Scroll>

      <ToastViewport placement={isNarrow() ? "topCenter" : "bottomRight"} />

      {/* NATIVE MOBILE TAB BAR, floating over the page */}
      <If when={mobileAvailable}>
        <TabBar
          testID="mobile-tabbar"
          class="absolute inset-x-0 bottom-0"
          onLayout={({ bounds }) => tabBarHeight.set(bounds.size.height)}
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
        <Panel class="p-(--space-control-x)">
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
                  icon={() => <Icon name="settings" size={14} />}
                />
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
              {/* Adaptation: how the app fits its device and its user */}
              <View class={isNarrow() ? "gap-2.5" : "flex-row flex-wrap items-center gap-x-5 gap-y-2"}>
                <Choice
                  label="Density"
                  testID="nav-density"
                  narrow={isNarrow()}
                  items={[
                    { value: "comfortable", label: "Standard" },
                    // A phone keeps touch sizing under compact, so there is nothing to show
                    ...(isPhoneDevice ? [] : [{ value: "compact" as const, label: "Compact" }]),
                    { value: "touch", label: "Touch" },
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
                <Field orientation="horizontal">
                  <FieldLabel>High contrast</FieldLabel>
                  <Switch
                    testID="nav-contrast"
                    native={false}
                    checked={highContrast()}
                    onChange={({ checked }) => choose(highContrast)(checked)}
                  />
                </Field>
                <If when={supportsNativeControls()}>
                  <Field orientation="horizontal">
                    <FieldLabel>Native OS controls</FieldLabel>
                    <Switch
                      testID="nav-native"
                      native={false}
                      checked={nativeControls()}
                      onChange={({ checked }) => choose(nativeControls)(checked)}
                    />
                  </Field>
                </If>
              </View>
            </If>
          </View>
        </Panel>
      </View>
    </View>
  );
}

mount(App);
