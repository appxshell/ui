// Text: renders copy strictly by semantic type role (caption through display) and color tone.

import { type JSX, type StyleProp, Text as NshText, type TextStyle } from "nsh";

import { cx, fontWeightFor, look } from "../core";
import { textLook, type TextRole, type TextTone } from "./look";

export type TextProps = {
  /** Type scale role (default `"body"`). */
  role?: TextRole;
  /** Semantic color tone (default `"neutral"`). */
  tone?: TextTone;
  /** Use the theme's monospace font stack (code, hashes, peer IDs). */
  mono?: boolean;
  /** Use equal-width tabular numerals for live counters, latency and timestamps. */
  tabular?: boolean;
  /** Announce as a heading of level 1–6 for screen readers. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Cap rendered lines only when full text is accessible elsewhere. */
  numberOfLines?: number;
  class?: string;
  style?: StyleProp<TextStyle>;
  children?: JSX.Element;
  accessibilityLabel?: string;
  testID?: string;
};

export function Text(props: TextProps) {
  const options = () => ({
    role: props.role ?? "body",
    tone: props.tone ?? "neutral",
    mono: props.mono ?? false,
  });
  const style = (): TextStyle | undefined => {
    const role = props.role ?? "body";
    const fontWeight =
      role === "label"
        ? fontWeightFor("label")
        : role === "title" || role === "headline" || role === "display"
          ? fontWeightFor("title")
          : undefined;
    if (fontWeight === undefined && !props.tabular && props.numberOfLines === undefined) return undefined;
    return {
      fontWeight,
      fontVariant: props.tabular ? ["tabular-nums"] : undefined,
      numberOfLines: props.numberOfLines,
    };
  };
  return (
    <NshText
      role={props.headingLevel === undefined ? undefined : "header"}
      accessibilityLevel={props.headingLevel}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(look(textLook, "text", options()), props.class)}
      style={[style() ?? null, props.style ?? null]}
    >
      {props.children}
    </NshText>
  );
}
