// ScrollEdge: the edge of a scroll view that content passes under, below controls that float there.

import { computed, type JSX, type ScrollEvent, signal, type StyleProp, View, type ViewStyle } from "nsh";

import { cx, FULL_BLEED, look, motion, type ScrollEdgeSide, scrollShade } from "../core";
import { scrollEdgeLook } from "./look";

/** How far content has to pass an edge before the edge shows, in points. */
const PASSED = 4;

/** Where one scroll view stands: give `onScroll` to it, and the whole to each `ScrollEdge` over it. */
export type ScrollEdges = {
  onScroll: (event: ScrollEvent) => void;
  /** Whether content lies beyond the edge. */
  passed: (edge: ScrollEdgeSide) => boolean;
};

export function createScrollEdges(): ScrollEdges {
  const top = signal(false);
  // A scroll view opens at its top, so until it says otherwise there is more below.
  const bottom = signal(true);
  return {
    onScroll: ({ offset, contentSize, size }) => {
      top.set(offset.y > PASSED);
      bottom.set(contentSize.height - size.height - offset.y > PASSED);
    },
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
  const shade = computed(() => scrollShade(edge()));
  return (
    <View
      class={cx(look(scrollEdgeLook, "container", {}), props.class)}
      style={[{ pointerEvents: "box-none" }, props.style ?? null]}
      testID={props.testID}
    >
      <View
        testID={props.testID === undefined ? undefined : props.testID + "-shade"}
        class={look(scrollEdgeLook, "shade", {})}
        style={{ ...FULL_BLEED, opacity: props.scroll.passed(edge()) ? 1 : 0, ...motion("fast", "enter", "opacity") }}
      >
        <Each of={shade()}>{(layer) => <View style={layer()} />}</Each>
      </View>
      {props.children}
    </View>
  );
}
