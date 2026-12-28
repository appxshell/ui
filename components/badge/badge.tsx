// Badge: compact static indicator for statuses, counts and categories across soft and solid looks.

import { type StyleProp, Text, View, type ViewStyle } from "nsh";

import {
  badgeMetrics,
  badgeRadius,
  cornerCurve,
  createControlMaterial,
  cx,
  filledFinish,
  fontWeightFor,
  look,
  MaterialFace,
  quietEdge,
  type QuietFillToken,
} from "../core";
import { badgeLook, type BadgePart, type BadgeTone, type BadgeVariant } from "./look";

export type BadgeProps = {
  /** Short status word, category or count. */
  label: string;
  /** Semantic color tone: `"neutral"` (default) unless conveying real status or accent. */
  tone?: BadgeTone;
  /** Visual style: `"soft"` (default) or `"solid"`. */
  variant?: BadgeVariant;
  /** How much of what lies behind the control is covered, `0..1` (default: what its color needs to be read). */
  cover?: number;
  /** Use equal-width tabular numerals (default `true`). */
  tabular?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
};

const SOFT_FILL: Record<BadgeTone, QuietFillToken> = {
  neutral: "secondary",
  accent: "selection",
  info: "info-subtle",
  success: "success-subtle",
  warning: "warning-subtle",
  destructive: "destructive-subtle",
};

export function Badge(props: BadgeProps) {
  const variant = () => props.variant ?? "soft";
  const material = createControlMaterial(() => ({
    cover: props.cover,
    bare: variant() !== "soft",
    // On a badge `destructive` is a status, not the solid color of an action.
    tone: props.tone === "destructive" ? "error" : props.tone,
    cornerRadius: badgeRadius(),
    interactive: false,
  }));
  const glass = () => material.render();
  const ownFill = () =>
    variant() === "solid"
      ? { style: filledFinish() }
      : material.ownFill({ fill: SOFT_FILL[props.tone ?? "neutral"], state: { style: quietEdge() } });
  const options = () => ({ tone: props.tone ?? "neutral", variant: variant(), glass: Boolean(glass()) });
  const part = (name: BadgePart) => look(badgeLook, name, options());
  const dims = () => badgeMetrics();
  const padding = () => ({ paddingHorizontal: dims().paddingHorizontal, paddingVertical: dims().paddingVertical });
  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      {...(glass()?.hostProps ?? {})}
      style={[
        {
          borderCurve: cornerCurve(),
          ...(glass()?.path === "shader" ? {} : padding()),
          ...(glass() ? glass()?.style : ownFill().style),
        },
        props.style ?? null,
      ]}
    >
      <MaterialFace material={material} radius={badgeRadius} class={part("face")} style={padding()}>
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
      </MaterialFace>
    </View>
  );
}
