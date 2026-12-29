// ProgressiveBlur: a blur that fades in toward one edge, for content that scrolls out under it.

import { computed, type JSX, type StyleProp, View, type ViewRef, type ViewStyle } from "nsh";

import type { ProgressiveBlurEdge } from "../../theme";
import { cx, look, resolveProgressiveBlur } from "../core";
import { progressiveBlurLook } from "./look";

export type ProgressiveBlurProps = {
  /** Which edge carries the strongest blur (`"top"` fades downward; `"bottom"` fades upward; default `"top"`). */
  edge?: ProgressiveBlurEdge;
  /** Maximum blur radius in points at the opaque edge (default `20`). */
  radius?: number;
  /**
   * Optional scroll view ref for native iOS 26+ scroll-edge fusion (`ios.scrollEdgeElement`) when `edge` is `"top"` or
   * `"bottom"`. Ignored elsewhere.
   */
  scrollView?: ViewRef;
  /**
   * Layer a subtle theme-tinted scrim gradient so labels stay legible over bright content or non-blur hosts (default
   * `true`).
   */
  scrim?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
  accessibilityLabel?: string;
  testID?: string;
};

/**
 * Progressive edge blur built from NSH's 5 doubling-radius `backdropFilter` + `maskImage` bands (with native iOS 26
 * `scrollEdgeElement` delegation when `scrollView` is passed, and an OKLCH theme scrim fallback where blur is
 * unavailable).
 */
export function ProgressiveBlur(props: ProgressiveBlurProps) {
  const resolved = computed(() =>
    resolveProgressiveBlur({
      edge: props.edge,
      radius: props.radius,
      scrollView: props.scrollView,
      scrim: props.scrim,
    }),
  );
  const content = computed(() => props.children);
  const hasChildren = () => content() !== undefined && content() !== null && content() !== false;

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(look(progressiveBlurLook, "container", {}), props.class)}
      style={[hasChildren() ? null : { pointerEvents: "none" }, props.style ?? null]}
      {...resolved().hostProps}
    >
      <Each of={resolved().layers} key={(band) => band.id}>
        {(band) => <View style={band().style} />}
      </Each>
      <If when={resolved().scrimStyle !== undefined}>
        <View style={resolved().scrimStyle} />
      </If>
      <If when={hasChildren()}>
        <View class={look(progressiveBlurLook, "content", {})}>{content()}</View>
      </If>
    </View>
  );
}
