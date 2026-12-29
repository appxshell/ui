// ListRow: a row of a list. With `onPress` it is nsh/base Button and can be the current item; without, a plain View.
// ListGroup: the rows of one group, at the same distances as those of a menu.

import { computed, type JSX, split, type StyleProp, Text, View, type ViewProps, type ViewStyle } from "nsh";
import { Button as BaseButton, type ButtonProps as BaseButtonProps } from "nsh/base";

import {
  controlStateStyles,
  cornerCurve,
  currentControls,
  cx,
  listRowMetrics,
  look,
  springMotion,
  surfaceMotion,
} from "../core";
import { listRowLook, type ListRowPart } from "./look";

type ListRowOwnProps = {
  /** The first line, and the row's name to a screen reader. */
  title: string;
  subtitle?: string;
  /** Before the text: an icon, a picture, or a control of its own such as a Checkbox. */
  leading?: JSX.Element;
  /** After the text: a value, a Badge, a chevron, or a control of its own such as a Switch. */
  trailing?: JSX.Element;
  /** Drawn in place of the title and the subtitle. */
  children?: JSX.Element;
  /** The current item: the folder a sidebar shows, the active filter. Needs `onPress`. */
  selected?: boolean;
  disabled?: boolean;
  /** Runs when the row is pressed. Without it the row is not a button and does not answer the pointer. */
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
  "children",
  "selected",
  "disabled",
  "onPress",
  "class",
  "style",
  "accessibilityLabel",
  "testID",
  "selectedStyle",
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
  const pressable = () => props.onPress !== undefined;
  const part = (name: ListRowPart) => look(listRowLook, name, { pressable: pressable() });
  const state = computed(() => controlStateStyles("button-ghost"));
  // A selected row keeps its fill under the pointer; one that a bar marks is as quiet as the others.
  const holdsFill = () => Boolean(props.selected) && currentControls().listSelectedMark !== "bar";
  const style = () => [
    { borderCurve: cornerCurve(), ...surfaceMotion(), minHeight: listRowMetrics(Boolean(props.subtitle)).minHeight },
    props.style ?? null,
  ];
  const [, rest] = split(props as BaseButtonProps & ListRowOwnProps, LIST_ROW_KEYS);

  const Parts = () => (
    <>
      <If when={props.leading}>{(el) => <View class={part("leading")}>{el()}</View>}</If>
      <View class={part("content")}>
        <If
          when={props.children}
          else={
            <>
              <Text class={part("title")}>{props.title}</Text>
              <If when={props.subtitle}>
                <Text class={part("subtitle")}>{props.subtitle}</Text>
              </If>
            </>
          }
        >
          {props.children}
        </If>
      </View>
      <If when={props.trailing}>{(el) => <View class={part("trailing")}>{el()}</View>}</If>
    </>
  );

  return (
    <If
      when={pressable()}
      else={
        <View
          {...(rest as ViewProps)}
          disabled={props.disabled}
          accessibilityLabel={props.accessibilityLabel}
          testID={props.testID}
          class={cx(part("container"), props.class)}
          style={style()}
        >
          <Parts />
        </View>
      }
    >
      <BaseButton
        {...rest}
        onPress={props.onPress}
        selected={props.selected}
        disabled={props.disabled}
        accessibilityLabel={props.accessibilityLabel ?? (props.children ? props.title : undefined)}
        testID={props.testID}
        class={cx(part("container"), props.class)}
        hoverStyle={holdsFill() ? undefined : state().hoverStyle}
        activeStyle={holdsFill() ? undefined : state().activeStyle}
        focusVisibleStyle={state().focusVisibleStyle}
        style={style()}
      >
        <If when={part("indicator")}>
          <View class={part("indicator")} style={springMotion("snappy", "background-color, transform, opacity")} />
        </If>
        <Parts />
      </BaseButton>
    </If>
  );
}

export type ListGroupProps = {
  children?: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
  /** The name of the group to a screen reader. */
  accessibilityLabel?: string;
  testID?: string;
};

export function ListGroup(props: ListGroupProps) {
  return (
    <View
      role="list"
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(look(listRowLook, "group", {}), props.class)}
      style={props.style}
    >
      {props.children}
    </View>
  );
}
