// Type: Text, Icon and Separator.

import { View } from "nsh";
import { t } from "nsh/i18n";
import { Icon, ICON_PATHS, type IconName, Separator, Text } from "xshell-ui";

import { Part, Section } from "./Section";

const ICONS = Object.keys(ICON_PATHS) as IconName[];

export function TypeSection(props: { class?: string }) {
  return (
    <Section title={t("sectionType")} class={props.class}>
      <Part title="Text">
        <View class="gap-1">
          <Text role="headline">{t("typeHeadline")}</Text>
          <Text role="title">{t("typeTitle")}</Text>
          <Text role="body">{t("typeBody")}</Text>
          <Text role="label">{t("typeLabel")}</Text>
          <Text role="detail" tone="muted">
            {t("typeDetail")}
          </Text>
          <Text role="caption" mono tabular tone="muted">
            Caption · 14 ms · 0x7f3a · 2026-12-21
          </Text>
        </View>
      </Part>
      <Part title="Icon">
        <View class="flex-row flex-wrap items-center gap-3">
          <Each of={ICONS} key={(name) => name}>
            {(name) => (
              <View class="bg-muted items-center justify-center rounded-(--radius) p-2">
                <Icon name={name()} />
              </View>
            )}
          </Each>
        </View>
      </Part>
      <Part title="Separator">
        <Separator />
        <View class="h-5 flex-row items-center gap-3">
          <Text role="detail">{t("edit")}</Text>
          <Separator orientation="vertical" />
          <Text role="detail">{t("share")}</Text>
        </View>
      </Part>
    </Section>
  );
}
