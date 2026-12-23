// Skeleton: loading placeholder block(s) with native pulse animation (still under Reduce Motion)
// and hidden from screen readers (the containing region owns aria-busy).

import { type StyleProp, View, type ViewStyle } from "nsh";

import { cx, look, loopMotion, skeletonLineHeight } from "../core";
import { skeletonLook, type SkeletonShape } from "./look";

export type SkeletonProps = {
  /** Placeholder geometry: `"line"` (default), `"rect"`, or `"circle"`. */
  shape?: SkeletonShape;
  /** Width in points (or percentage string). */
  width?: number | `${number}%`;
  /** Height in points. Defaults to body line height for `"line"`, or `width` for `"circle"`. */
  height?: number;
  /** Number of stacked lines when `shape="line"` (last line shortens to 70%). */
  lines?: number;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Skeleton(props: SkeletonProps) {
  const shape = () => props.shape ?? "line";
  const count = () => Math.max(1, props.lines ?? 1);
  const blockClass = () => look(skeletonLook, "block", { shape: shape() });
  const pulse = () => loopMotion("pulse", 1400);

  const dims = (index: number) => {
    const s = shape();
    const h =
      props.height ??
      (s === "circle"
        ? typeof props.width === "number"
          ? props.width
          : 40
        : s === "rect"
          ? 80
          : skeletonLineHeight());
    const w =
      props.width ?? (s === "circle" ? h : count() > 1 && index === count() - 1 ? ("70%" as const) : ("100%" as const));
    return { width: w, height: h };
  };

  return (
    <If
      when={count() > 1 && shape() === "line"}
      else={
        <View
          accessible={false}
          role="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          testID={props.testID}
          class={cx(blockClass(), props.class)}
          style={[{ ...dims(0), ...pulse() }, props.style ?? null]}
        />
      }
    >
      <View
        accessible={false}
        role="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        testID={props.testID}
        class={cx(look(skeletonLook, "group", { shape: "line" }), props.class)}
        style={props.style}
      >
        <Each of={Array.from({ length: count() }, (_, i) => i)} key="index">
          {(i) => <View class={blockClass()} style={{ ...dims(i()), ...pulse() }} />}
        </Each>
      </View>
    </If>
  );
}
