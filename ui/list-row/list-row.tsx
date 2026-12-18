// ListRow: nsh/base Button as a row of a list, with a title, an optional subtitle and optional content
// on either side. The current item is `selected`; the containing List owns arrow keys.

import { type JSX, Text, View } from "nsh";
import { Button } from "nsh/base";

import { look, motion } from "../core";
import { type ListRowPart, listRowLook } from "./look";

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
  /** What screen readers say when the title and subtitle are not enough. */
  accessibilityLabel?: string;
  testID?: string;
};

export function ListRow(props: ListRowProps) {
  const part = (name: ListRowPart) => look(listRowLook, name, {});
  return (
    <Button
      onPress={props.onPress}
      selected={props.selected}
      disabled={props.disabled}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={part("container")}
      style={motion("fast", "standard")}
    >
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
