// ScrollEdge: the edge of a scroll view that content passes under, below controls that float there.

import { computed, type JSX, type ScrollEvent, signal, type StyleProp, View, type ViewRef, type ViewStyle } from "nsh";

import { cx, FULL_BLEED, look, motion, nativeScrollEdge, type ScrollEdgeSide, scrollShade } from "../core";
import { scrollEdgeLook } from "./look";

/** How far content has to pass an edge before the edge shows, in points. */
const PASSED = 4;

/** Where one scroll view stands: give `ref` and `onScroll` to it, and the whole to each `ScrollEdge` over it. */
export type ScrollEdges = {
  ref: (view: ViewRef | null | undefined) => void;
  onScroll: (event: ScrollEvent) => void;
  view: () => ViewRef | undefined;
  /** Whether content lies beyond the edge. */
  passed: (edge: ScrollEdgeSide) => boolean;
};

export function createScrollEdges(): ScrollEdges {
  const view = signal<ViewRef | undefined>(undefined);
  const top = signal(false);
  // A scroll view opens at its top, so until it says otherwise there is more below.
  const bottom = signal(true);
  return {
    ref: (next) => view.set(next ?? undefined),
    onScroll: ({ offset, contentSize, size }) => {
      top.set(offset.y > PASSED);
      bottom.set(contentSize.height - size.height - offset.y > PASSED);
    },
    view,
    passed: (edge) => (edge === "top" ? top() : bottom()),
  };
}

export type ScrollEdgeProps = {
  /** The scroll view it lies over, from `createScrollEdges()`. */
  scroll: ScrollEdges;
  /** Which edge of the scroll view it lies at (default `"top"`). */
  edge?: ScrollEdgeSide;
  class?: string;
  style?: StyleProp<ViewStyle>;
  /** The controls that float at the edge. */
  children?: JSX.Element;
  testID?: string;
};

export function ScrollEdge(props: ScrollEdgeProps) {
  const edge = (): ScrollEdgeSide => props.edge ?? "top";
  const native = computed(() => nativeScrollEdge(props.scroll.view(), edge()));
  const shade = computed(() => scrollShade(edge()));
  return (
    <View
      class={cx(look(scrollEdgeLook, "container", {}), props.class)}
      style={[{ pointerEvents: "box-none" }, props.style ?? null]}
      testID={props.testID}
      {...native()}
    >
      <If when={!native()}>
        <View
          testID={props.testID === undefined ? undefined : props.testID + "-shade"}
          class={look(scrollEdgeLook, "shade", {})}
          style={{ ...FULL_BLEED, opacity: props.scroll.passed(edge()) ? 1 : 0, ...motion("fast", "enter", "opacity") }}
        >
          <Each of={shade()}>{(layer) => <View style={layer()} />}</Each>
        </View>
      </If>
      {props.children}
    </View>
  );
}
