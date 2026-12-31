// The rows of the list of Select and of Combobox.

import { type JSX, Text, View } from "nsh";
import type { SelectItem } from "nsh/base";
import { t } from "nsh/i18n";

import {
  currentControls,
  fontWeightFor,
  iconSize,
  look,
  optionClass,
  type OptionPart,
  popupHeadingWeight,
  selectPopupMetrics,
} from "../core";
import { Icon } from "../icon";
import { selectLook } from "./look";

export type SelectOption<T extends string = string> = {
  value: T;
  label: string;
  /** Extra search terms matched alongside `label` (synonyms, English/Chinese aliases). */
  keywords?: readonly string[];
  disabled?: boolean;
  group?: string;
};

export const optionPart = (name: OptionPart) => optionClass(name, currentControls());

/** The options as nsh/base takes them. */
export function baseOptions(options: readonly SelectOption[]): SelectItem[] {
  return options.map((it) => ({
    value: it.value,
    title: it.label,
    ...(it.keywords ? { keywords: [...it.keywords] } : {}),
    disabled: it.disabled,
    group: it.group,
  }));
}

export function OptionRow(props: { title: string }) {
  const usesPill = () => currentControls().menuSelectedMark === "pill";
  return (
    <View class={optionPart("content")} style={{ ...selectPopupMetrics().row, ...selectPopupMetrics().rowInset }}>
      <If when={usesPill()}>
        <View class={optionPart("pill")} />
      </If>
      <Text class={optionPart("label")} style={selectPopupMetrics().rowLabel}>
        {props.title}
      </Text>
      <If when={!usesPill()}>
        <View class={optionPart("check")}>
          <View class={optionPart("checkRest")}>
            <Icon name="check" size={iconSize("sm")} tone="accent" />
          </View>
          <View class={optionPart("checkFocused")}>
            <Icon name="check" size={iconSize("sm")} tone="inverse" />
          </View>
        </View>
      </If>
    </View>
  );
}

export function OptionHeading(props: { title: string }) {
  return (
    <Text
      class={look(selectLook, "groupHeader", { invalid: false, open: false })}
      style={{ ...selectPopupMetrics().rowInset, fontWeight: popupHeadingWeight() }}
    >
      {props.title}
    </Text>
  );
}

/** What `header` shows: a string as the title of the list, an element as it is. */
export function ListHeader(props: { content: JSX.Element }) {
  return typeof props.content === "string" ? (
    <Text
      role="header"
      accessibilityLevel={2}
      class={look(selectLook, "title", { invalid: false, open: false })}
      style={{ ...selectPopupMetrics().rowInset, fontWeight: fontWeightFor("title") }}
    >
      {props.content}
    </Text>
  ) : (
    props.content
  );
}

export function NoOptions(props: { text?: string }) {
  return <Text class={optionPart("empty")}>{props.text ?? t("xshell-ui.noMatches")}</Text>;
}
