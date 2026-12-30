// The look of the whole showcase: theme, accent, appearance, density, motion and language, all chosen from
// one settings button that each page puts where its product would.

import { batch, platform, signal, untracked, View } from "nsh";
import { t } from "nsh/i18n";
import {
  applyPreferences,
  type DensityPreference,
  Field,
  FieldLabel,
  Icon,
  IconButton,
  type MotionPreference,
  Popover,
  SegmentedControl,
  type SegmentedItem,
  Switch,
} from "xshell-ui";

import { type AccentKey, ACCENTS, type ThemeKey, THEMES } from "../lib/themes";

export function createLook() {
  const theme = signal<ThemeKey>("shellui");
  const accent = signal<AccentKey>("dsh");
  const appearance = signal<"light" | "dark">("light");
  const density = signal<DensityPreference>("auto");
  const locale = signal<"system" | "zh-CN" | "en-US">("system");
  const motionPreference = signal<Exclude<MotionPreference, "system">>("full");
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
    highContrast,
    choose,
  };
}

export type Look = ReturnType<typeof createLook>;

function Choice<T extends string>(props: {
  label: string;
  testID: string;
  items: readonly SegmentedItem<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <Field disabled={props.disabled}>
      <FieldLabel>{props.label}</FieldLabel>
      <SegmentedControl
        testID={props.testID}
        native={false}
        fill
        items={props.items}
        value={props.value}
        onChange={({ value }) => props.onChange(value)}
      />
    </Field>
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
          accessibilityLabel={t("look")}
        />
      }
    >
      <View class="gap-3 p-1">
        <Choice
          testID="bench-theme"
          label={t("theme")}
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
          label={t("accent")}
          items={[
            { value: "dsh", label: "DSH" },
            { value: "link", label: "Link" },
            { value: "ops", label: "Ops" },
            { value: "theme", label: t("themeAccent") },
          ]}
          value={look.accent()}
          onChange={look.choose(look.accent)}
        />
        <Choice
          testID="bench-appearance"
          label={t("appearance")}
          items={[
            { value: "light", label: t("light") },
            { value: "dark", label: t("dark") },
          ]}
          value={look.appearance()}
          onChange={look.choose(look.appearance)}
        />
        {/* A phone or tablet keeps touch sizing under compact, so there is nothing to choose */}
        <If when={platform.idiom !== "phone" && platform.idiom !== "pad"}>
          <Choice
            testID="bench-density"
            label={t("density")}
            items={[
              { value: "auto", label: t("standard") },
              { value: "compact", label: t("compact") },
            ]}
            value={look.density()}
            onChange={look.choose(look.density)}
          />
        </If>
        <Choice
          testID="bench-motion"
          label={t("motion")}
          items={[
            { value: "full", label: t("full") },
            { value: "reduced", label: t("reduced") },
            { value: "none", label: t("none") },
          ]}
          value={look.motionPreference()}
          onChange={look.choose(look.motionPreference)}
        />
        <Choice
          testID="bench-locale"
          label={t("language")}
          items={[
            { value: "system", label: t("auto") },
            { value: "zh-CN", label: "中文" },
            { value: "en-US", label: "English" },
          ]}
          value={look.locale()}
          onChange={look.choose(look.locale)}
        />
        <Field orientation="horizontal">
          <FieldLabel>{t("highContrast")}</FieldLabel>
          <Switch
            testID="bench-contrast"
            native={false}
            checked={look.highContrast()}
            onChange={({ checked }) => look.choose(look.highContrast)(checked)}
          />
        </Field>
      </View>
    </Popover>
  );
}
