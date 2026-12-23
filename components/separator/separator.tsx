// Separator: a hairline rule dividing groups of content or toolbar sections.
// Adapts automatically to translucent surfaces via Vibrancy `mixBlendMode` (`plus-darker` / `plus-lighter`).
// NSH 0.10.1's AccessibilityRole has no "separator" value yet; marked non-interactive (`role="none"`).

import { type StyleProp, View, type ViewStyle } from "nsh";

import { cx, InsideTranslucent, look, vibrancyBlendStyle } from "../core";
import { separatorLook, type SeparatorOrientation } from "./look";

export type SeparatorProps = {
  /** Horizontal rule (default) or vertical divider inside a row. */
  orientation?: SeparatorOrientation;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Separator(props: SeparatorProps) {
  const insideTranslucent = InsideTranslucent();
  const options = () => ({ orientation: props.orientation ?? "horizontal" });
  return (
    <View
      role="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID={props.testID}
      class={cx(look(separatorLook, "line", options()), props.class)}
      style={[vibrancyBlendStyle(insideTranslucent()) ?? null, props.style ?? null]}
    />
  );
}
