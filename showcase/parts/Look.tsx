// The look of the whole showcase: theme, accent, appearance, density, motion and language, all chosen from
// one settings button that each page puts where its product would.

import { batch, platform, signal, untracked, View } from "nsh";
import {
  applyPreferences,
  type DensityPreference,
  Icon,
  IconButton,
  type MaterialBackend,
  type MaterialPath,
  type MotionPreference,
  Popover,
  SegmentedControl,
  type SegmentedItem,
  Slider,
  Switch,
  Text,
} from "xshell-ui";

import { drawnBy } from "../lib/drawn-by";
import { isChinese, t } from "../lib/locale";
import { type AccentKey, ACCENTS, type ThemeKey, THEMES } from "../lib/themes";

export function createLook() {
  const theme = signal<ThemeKey>("shellui");
  const accent = signal<AccentKey>("dsh");
  const appearance = signal<"light" | "dark">("light");
  const density = signal<DensityPreference>("auto");
  const locale = signal<"zh-CN" | "en-US">(isChinese() ? "zh-CN" : "en-US");
  const motionPreference = signal<Exclude<MotionPreference, "system">>("full");
  const backend = signal<MaterialBackend>("auto");
  const intensity = signal(50);
  const highContrast = signal(false);

  const apply = () => {
    const product = accent();
    applyPreferences({
      appearance: appearance(),
      theme: THEMES[theme()].ui.id,
      accent: product === "theme" ? "theme" : ACCENTS[product],
      density: density(),
      locale: locale(),
      motion: motionPreference(),
      contrast: highContrast() ? "high" : "normal",
      material: {
        intensity: intensity() / 100,
        backend: backend(),
      },
    });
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
  untracked(apply);

  return {
    theme,
    accent,
    appearance,
    density,
    locale,
    motionPreference,
    backend,
    intensity,
    highContrast,
    choose,
  };
}

export type Look = ReturnType<typeof createLook>;

const rendererName = (path: MaterialPath) =>
  ({ native: "Native", shader: "WGSL", css: "CSS", solid: t("实色", "Solid") })[path];

function Choice<T extends string>(props: {
  label: string;
  testID: string;
  items: readonly SegmentedItem<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <View class="gap-1">
      <Text role="caption" tone="muted">
        {props.label}
      </Text>
      <SegmentedControl
        testID={props.testID}
        accessibilityLabel={props.label}
        native={false}
        fill
        disabled={props.disabled}
        items={props.items}
        value={props.value}
        onChange={({ value }) => props.onChange(value)}
      />
    </View>
  );
}

export function LookButton(props: { look: Look; align: "start" | "end"; onPicture: boolean }) {
  const look = untracked(() => props.look);
  return (
    <Popover
      align={props.align}
      minWidth={340}
      trigger={
        <IconButton
          testID="bench-settings"
          variant={props.onPicture ? "secondary" : "ghost"}
          icon={<Icon name="settings" />}
          accessibilityLabel={t("外观", "Look")}
        />
      }
    >
      <View class="gap-3 p-1">
        <Choice
          testID="bench-theme"
          label={t("主题", "Theme")}
          items={[
            { value: "shellui", label: "Shell UI" },
            { value: "apple", label: "Apple" },
            { value: "winui", label: "WinUI" },
            { value: "material", label: "Material" },
          ]}
          value={look.theme()}
          onChange={look.choose(look.theme)}
        />
        <Choice
          testID="bench-accent"
          label={t("主色", "Accent")}
          items={[
            { value: "dsh", label: "DSH" },
            { value: "link", label: "Link" },
            { value: "ops", label: "Ops" },
            { value: "theme", label: t("主题自带", "Theme's") },
          ]}
          value={look.accent()}
          onChange={look.choose(look.accent)}
        />
        <Choice
          testID="bench-appearance"
          label={t("明暗", "Appearance")}
          items={[
            { value: "light", label: t("亮", "Light") },
            { value: "dark", label: t("暗", "Dark") },
          ]}
          value={look.appearance()}
          onChange={look.choose(look.appearance)}
        />
        {/* A phone or tablet keeps touch sizing under compact, so there is nothing to choose */}
        <If when={platform.idiom !== "phone" && platform.idiom !== "pad"}>
          <Choice
            testID="bench-density"
            label={t("密度", "Density")}
            items={[
              { value: "auto", label: t("标准", "Standard") },
              { value: "compact", label: t("紧凑", "Compact") },
            ]}
            value={look.density()}
            onChange={look.choose(look.density)}
          />
        </If>
        <Choice
          testID="bench-motion"
          label={t("动效", "Motion")}
          items={[
            { value: "full", label: t("完整", "Full") },
            { value: "reduced", label: t("减少", "Reduced") },
            { value: "none", label: t("关闭", "None") },
          ]}
          value={look.motionPreference()}
          onChange={look.choose(look.motionPreference)}
        />
        <Choice
          testID="bench-locale"
          label={t("语言", "Language")}
          items={[
            { value: "zh-CN", label: "中文" },
            { value: "en-US", label: "English" },
          ]}
          value={look.locale()}
          onChange={look.choose(look.locale)}
        />
        <Choice
          testID="bench-backend"
          label={t("材质渲染方式", "Material renderer")}
          items={[
            { value: "auto", label: t("自动", "Auto") },
            { value: "native", label: "Native" },
            { value: "shader", label: "WGSL" },
            { value: "css", label: "CSS" },
          ]}
          value={look.backend()}
          disabled={look.highContrast()}
          onChange={look.choose(look.backend)}
        />
        <Text testID="bench-drawn" role="caption" tone="muted">
          {t(
            `实际绘制：栏 ${rendererName(drawnBy("bar"))}，浮层 ${rendererName(drawnBy("overlay"))}`,
            `Drawn by: bars ${rendererName(drawnBy("bar"))}, overlays ${rendererName(drawnBy("overlay"))}`,
          )}
        </Text>
        <Text role="caption" tone="muted">
          {t("材质强度", "Material intensity")}
        </Text>
        <Slider
          testID="bench-intensity"
          accessibilityLabel={t("材质强度", "Material intensity")}
          min={0}
          max={100}
          step={1}
          value={look.intensity()}
          disabled={look.highContrast()}
          valueVisible
          formatValue={(value) => `${Math.round(value)}%`}
          onChange={({ value }) => look.choose(look.intensity)(value)}
        />
        <Switch
          testID="bench-contrast"
          native={false}
          label={t("高对比度", "High contrast")}
          checked={look.highContrast()}
          onChange={({ checked }) => look.choose(look.highContrast)(checked)}
        />
      </View>
    </Popover>
  );
}
