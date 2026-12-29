// Badge: compact static indicator for statuses, counts and categories across soft and solid looks.

import { type StyleProp, Text, View, type ViewStyle } from "nsh";

import {
  badgeMetrics,
  cornerCurve,
  cx,
  fontWeightFor,
  type Glass,
  glassSurface,
  isGlass,
  look,
  markFinish,
  quietEdge,
} from "../core";
import { badgeLook, type BadgePart, badgeTint, type BadgeTone, type BadgeVariant } from "./look";

export type BadgeProps = {
  /** Short status word, category or count. */
  label: string;
  /** Semantic color tone: `"neutral"` (default) unless conveying real status or accent. */
  tone?: BadgeTone;
  /** Visual style: `"soft"` (default) or `"solid"`. */
  variant?: BadgeVariant;
  /** Use equal-width tabular numerals (default `true`). */
  tabular?: boolean;
  /** Draws the badge as glass, tinted with the full color of its `tone`. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
};

export function Badge(props: BadgeProps) {
  const tone = () => props.tone ?? "neutral";
  // Glass takes the full color of a tone: words in the color itself are hard to read on whatever shows through.
  const variant = (): BadgeVariant =>
    isGlass(props.glass) && tone() !== "neutral" ? "solid" : (props.variant ?? "soft");
  const options = () => ({ tone: tone(), variant: variant() });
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
          ...(variant() === "solid" ? markFinish(true) : quietEdge()),
          ...glassSurface(props.glass, { tint: badgeTint(options()), shadow: null })?.style,
        },
        props.style ?? null,
      ]}
    >
      <Text
        class={part("label")}
        maxFontSizeMultiplier={1.35}
        style={{
          fontWeight: fontWeightFor("label"),
          fontVariant: (props.tabular ?? true) ? ["tabular-nums"] : undefined,
        }}
      >
        {props.label}
      </Text>
    </View>
  );
}
