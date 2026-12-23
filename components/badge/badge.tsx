// Badge: compact static indicator for statuses, counts and categories across soft, outline and solid looks.

import { type StyleProp, Text, View, type ViewStyle } from "nsh";

import { badgeMetrics, cornerCurve, cx, fontWeightFor, look } from "../core";
import { badgeLook, type BadgePart, type BadgeTone, type BadgeVariant } from "./look";

export type BadgeProps = {
  /** Short status word, category or count. */
  label: string;
  /** Semantic color tone: `"neutral"` (default) unless conveying real status or accent. */
  tone?: BadgeTone;
  /** Visual style: `"soft"` (default), `"outline"`, or `"solid"`. */
  variant?: BadgeVariant;
  /** Use equal-width tabular numerals (default `true`). */
  tabular?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
};

export function Badge(props: BadgeProps) {
  const options = () => ({ tone: props.tone ?? "neutral", variant: props.variant ?? "soft" });
  const part = (name: BadgePart) => look(badgeLook, name, options());
  const dims = () => badgeMetrics();
  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      style={[
        {
          borderCurve: cornerCurve(),
          paddingHorizontal: dims().paddingHorizontal,
          paddingVertical: dims().paddingVertical,
        },
        props.style ?? null,
      ]}
    >
      <Text
        class={part("label")}
        maxFontSizeMultiplier={1.35}
        style={{
          fontSize: dims().fontSize,
          fontWeight: fontWeightFor("label"),
          fontVariant: (props.tabular ?? true) ? ["tabular-nums"] : undefined,
        }}
      >
        {props.label}
      </Text>
    </View>
  );
}
