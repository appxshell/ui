// ListRow: nsh/base Button as a row of a list marked by the theme's `listSelectedMark`,
// with zero-overhead opt-in drag-and-drop wrapper for list reordering and group drops.

import { computed, type JSX, split, type StyleProp, Text, View, type ViewStyle } from "nsh";
import { Button as BaseButton, type ButtonProps as BaseButtonProps } from "nsh/base";

import {
  controlStateStyles,
  cornerCurve,
  currentControls,
  cx,
  type DragDropProps,
  listRowMetrics,
  look,
  springMotion,
  surfaceMotion,
} from "../core";
import { listRowLook, type ListRowPart } from "./look";

type ListRowOwnProps = DragDropProps & {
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

const LIST_ROW_KEYS = [
  "title",
  "subtitle",
  "leading",
  "trailing",
  "accessory",
  "selected",
  "disabled",
  "onPress",
  "class",
  "style",
  "accessibilityLabel",
  "testID",
  "dragValue",
  "dragPreview",
  "canDrop",
  "onDragEnter",
  "onDragOver",
  "onDragLeave",
  "onDrop",
  "selectedStyle",
  "children",
  "classList",
  "hoverStyle",
  "activeStyle",
  "focusStyle",
  "focusWithinStyle",
  "focusVisibleStyle",
  "disabledStyle",
] as const;

export type ListRowProps = Omit<BaseButtonProps, (typeof LIST_ROW_KEYS)[number]> & ListRowOwnProps;

export function ListRow(props: ListRowProps) {
  const part = (name: ListRowPart) => look(listRowLook, name, {});
  const baseMinH = () => listRowMetrics(Boolean(props.subtitle)).minHeight;
  const state = computed(() => controlStateStyles("button-ghost"));
  // A selected row keeps its fill under the pointer; one that a bar marks is as quiet as the others.
  const holdsFill = () => Boolean(props.selected) && currentControls().listSelectedMark !== "bar";
  const hasDnd = () =>
    (props.dragValue !== undefined && props.dragValue !== null) ||
    props.canDrop !== undefined ||
    props.onDragEnter !== undefined ||
    props.onDragOver !== undefined ||
    props.onDragLeave !== undefined ||
    props.onDrop !== undefined;
  const [, rest] = split(props as BaseButtonProps & ListRowOwnProps, LIST_ROW_KEYS);

  const renderRow = () => (
    <BaseButton
      {...rest}
      onPress={props.onPress}
      selected={props.selected}
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      hoverStyle={holdsFill() ? undefined : state().hoverStyle}
      activeStyle={holdsFill() ? undefined : state().activeStyle}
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
      <If when={props.leading}>{(el) => <View class={part("leading")}>{el()}</View>}</If>
      <View class={part("content")}>
        <Text class={part("title")}>{props.title}</Text>
        <If when={props.subtitle}>
          <Text class={part("subtitle")}>{props.subtitle}</Text>
        </If>
      </View>
      <If when={props.trailing}>{(el) => <View class={part("trailing")}>{el()}</View>}</If>
      <If when={props.accessory}>{(el) => <View class={part("accessory")}>{el()}</View>}</If>
    </BaseButton>
  );

  return (
    <If when={hasDnd()} else={renderRow()}>
      <View
        disabled={props.disabled}
        dragValue={props.dragValue}
        dragPreview={props.dragPreview}
        canDrop={props.canDrop}
        onDragEnter={props.onDragEnter}
        onDragOver={props.onDragOver}
        onDragLeave={props.onDragLeave}
        onDrop={props.onDrop}
        class={part("dragWrap")}
        style={{ borderCurve: cornerCurve() }}
      >
        {renderRow()}
      </View>
    </If>
  );
}
