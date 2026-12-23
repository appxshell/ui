// Text: renders copy strictly by semantic type role (caption through display) and color tone.

import { type JSX, type StyleProp, Text as NshText, type TextStyle } from "nsh";

import { cx, fieldInputColors, fontWeightFor, InsideTranslucent, look, vibrancyBlendStyle } from "../core";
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
  /** Allow the user to select and copy the text (hashes, keys, logs, endpoints). */
  selectable?: boolean;
  /** Announce as a heading of level 1–6 for screen readers. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Cap rendered lines only when full text is accessible elsewhere. */
  numberOfLines?: number;
  /** Truncation strategy when `numberOfLines` clips the text (for example `"ellipsis-middle"` for paths/hashes). */
  textOverflow?: TextStyle["textOverflow"];
  /** Upper bound for Dynamic Type scaling (defaults to `1.4` for `"display"`, `1.5` for `"headline"`). */
  maxFontSizeMultiplier?: number;
  class?: string;
  style?: StyleProp<TextStyle>;
  children?: JSX.Element;
  accessibilityLabel?: string;
  testID?: string;
};

export function Text(props: TextProps) {
  const insideTranslucent = InsideTranslucent();
  const options = () => ({
    role: props.role ?? "body",
    tone: props.tone ?? "neutral",
    mono: props.mono ?? false,
  });
  const style = (): TextStyle | undefined => {
    const role = props.role ?? "body";
    const tone = props.tone ?? "neutral";
    const fontWeight =
      role === "label"
        ? fontWeightFor("label")
        : role === "title" || role === "headline" || role === "display"
          ? fontWeightFor("title")
          : undefined;
    const blend = tone === "muted" ? vibrancyBlendStyle(insideTranslucent())?.mixBlendMode : undefined;
    if (
      fontWeight === undefined &&
      !props.tabular &&
      !props.selectable &&
      props.numberOfLines === undefined &&
      props.textOverflow === undefined &&
      blend === undefined
    ) {
      return undefined;
    }
    return {
      fontWeight,
      fontVariant: props.tabular ? ["tabular-nums"] : undefined,
      userSelect: props.selectable ? "text" : undefined,
      selectionColor: props.selectable ? fieldInputColors().selectionColor : undefined,
      numberOfLines: props.numberOfLines,
      textOverflow: props.textOverflow,
      mixBlendMode: blend,
    };
  };
  const maxScale = () => {
    if (props.maxFontSizeMultiplier !== undefined) return props.maxFontSizeMultiplier;
    if (props.role === "display") return 1.4;
    if (props.role === "headline") return 1.5;
    return undefined;
  };
  return (
    <NshText
      role={props.headingLevel === undefined ? undefined : "header"}
      accessibilityLevel={props.headingLevel}
      accessibilityLabel={props.accessibilityLabel}
      maxFontSizeMultiplier={maxScale()}
      testID={props.testID}
      class={cx(look(textLook, "text", options()), props.class)}
      style={[style() ?? null, props.style ?? null]}
    >
      {props.children}
    </NshText>
  );
}
