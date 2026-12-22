// Separator: a hairline rule dividing groups of content or toolbar sections.
// NSH 0.10.1's AccessibilityRole has no "separator" value yet; marked non-interactive (`role="none"`).

import { type StyleProp, View, type ViewStyle } from "nsh";

import { cx, look } from "../core";
import { separatorLook, type SeparatorOrientation } from "./look";

export type SeparatorProps = {
  /** Horizontal rule (default) or vertical divider inside a row. */
  orientation?: SeparatorOrientation;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Separator(props: SeparatorProps) {
  const options = () => ({ orientation: props.orientation ?? "horizontal" });
  return (
    <View
      role="none"
      accessible={false}
      testID={props.testID}
      class={cx(look(separatorLook, "line", options()), props.class)}
      style={props.style}
    />
  );
}
