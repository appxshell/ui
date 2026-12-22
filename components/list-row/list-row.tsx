// ListRow: nsh/base Button as a row of a list obeying theme selected-mark switches.

import { type JSX, type StyleProp, Text, View, type ViewStyle } from "nsh";
import { Button } from "nsh/base";

import { controlStateStyles, cornerCurve, cx, listRowMetrics, look, springMotion, surfaceMotion } from "../core";
import { listRowLook, type ListRowPart } from "./look";

export type ListRowProps = {
  title: string;
  subtitle?: string;
  /** An icon or avatar before the text. */
  leading?: JSX.Element;
  /** A value or badge after the text. */
  trailing?: JSX.Element;
  /** A mark at the end of the row, such as a chevron. */
  accessory?: JSX.Element;
  /** The current item: the folder a sidebar shows, the active filter. */
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
};

export function ListRow(props: ListRowProps) {
  const part = (name: ListRowPart) => look(listRowLook, name, {});
  const baseMinH = () => listRowMetrics(Boolean(props.subtitle)).minHeight;
  const state = () => controlStateStyles("list-row");
  return (
    <Button
      onPress={props.onPress}
      selected={props.selected}
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      hoverStyle={state().hoverStyle}
      activeStyle={state().activeStyle}
      focusVisibleStyle={state().focusVisibleStyle}
      style={[
        {
          borderCurve: cornerCurve(),
          ...surfaceMotion(),
          minHeight: baseMinH(),
        },
        props.style ?? null,
      ]}
    >
      <If when={part("indicator")}>
        <View class={part("indicator")} style={springMotion("snappy", "background-color, transform, opacity")} />
      </If>
      <If when={props.leading}>
        <View class={part("leading")}>{props.leading}</View>
      </If>
      <View class={part("content")}>
        <Text class={part("title")}>{props.title}</Text>
        <If when={props.subtitle}>
          <Text class={part("subtitle")}>{props.subtitle}</Text>
        </If>
      </View>
      <If when={props.trailing}>
        <View class={part("trailing")}>{props.trailing}</View>
      </If>
      <If when={props.accessory}>
        <View class={part("accessory")}>{props.accessory}</View>
      </If>
    </Button>
  );
}
