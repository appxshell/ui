// The rows of the list of Select and of Combobox.

import { Text, View } from "nsh";
import type { SelectItem } from "nsh/base";

import {
  currentControls,
  fontWeightFor,
  iconSize,
  look,
  optionClass,
  type OptionPart,
  selectPopupMetrics,
  uiString,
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
    <View
      class={optionPart("content")}
      style={{ minHeight: selectPopupMetrics().rowMinHeight, ...selectPopupMetrics().rowInset }}
    >
      <If when={usesPill()}>
        <View class={optionPart("pill")} />
      </If>
      <Text class={optionPart("label")} style={{ numberOfLines: 1 }}>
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
      style={{ ...selectPopupMetrics().rowInset, fontWeight: fontWeightFor("label") }}
    >
      {props.title}
    </Text>
  );
}

export function NoOptions(props: { text?: string }) {
  return <Text class={optionPart("empty")}>{props.text ?? uiString("noMatches")}</Text>;
}
