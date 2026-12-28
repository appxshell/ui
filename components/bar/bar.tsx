// Bar: top bars, sidebars, bottom bars and floating toolbars on the chrome layer, in the theme's chrome material.
// ProgressiveBlur, the edge fade that content scrolls under, lives here too.

import { computed, type JSX, type StyleProp, View, type ViewRef, type ViewStyle } from "nsh";

import type { ProgressiveBlurEdge } from "../../theme";
import { cx, look, MaterialView, resolveProgressiveBlur, resolveSurface, surfaceCornerRadius } from "../core";
import { barLook, type BarPlacement } from "./look";

export type BarProps = {
  /**
   * The window edge the bar is docked to (default `"top"`), which puts its divider on the content side; or `"floating"`
   * for a rounded bar standing free over the content.
   */
  placement?: BarPlacement;
  /** Draw the edge line on a solid bar (default `true`). A translucent bar shows the material's own rim instead. */
  bordered?: boolean;
  /** How much of what lies behind is covered, `0..1` (default: the veil of the theme's chrome material). */
  cover?: number;
  /**
   * Blur radius in points, `0..60` (default: the material's own). The system's materials have no such setting, so ui
   * draws the material itself.
   */
  blur?: number;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
  accessibilityLabel?: string;
  testID?: string;
};

export function Bar(props: BarProps) {
  const placement = (): BarPlacement => props.placement ?? "top";
  const containerClass = (translucent: boolean) =>
    look(barLook, "container", { placement: placement(), bordered: props.bordered ?? true, translucent });
  return (
    <MaterialView
      resolve={(context) =>
        resolveSurface({
          layer: "chrome",
          scope: context.scope,
          cover: props.cover,
          blur: props.blur,
          cornerRadius: surfaceCornerRadius(placement() === "floating" ? "container" : "none"),
          nested: context.nested,
          allowShader: context.allowShader,
        })
      }
      look={(translucent) => cx(containerClass(translucent), props.class)}
      style={props.style}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
    >
      {props.children}
    </MaterialView>
  );
}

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

const PROGRESSIVE_LOOK_OPTS = { placement: "top", bordered: false, translucent: true } as const;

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
  const rootClass = () => look(barLook, "progressive", PROGRESSIVE_LOOK_OPTS);
  const contentClass = () => look(barLook, "progressiveContent", PROGRESSIVE_LOOK_OPTS);

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
      class={cx(rootClass(), props.class)}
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
        <View class={contentClass()}>{content()}</View>
      </If>
    </View>
  );
}
