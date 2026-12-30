// Panel: a pane that holds text and controls. Docked to an edge it is window chrome, a bar or sidebar; free, it holds
// floating tools and is made as a popup is.

import { computed, type JSX, type StyleProp, View, type ViewStyle } from "nsh";

import {
  cx,
  type Glass,
  glassSurface,
  isContrastHigh,
  look,
  paneSurface,
  RaisedContext,
  type SurfaceRadius,
} from "../core";
import { type PanelEdge, panelLook, type PanelPart } from "./look";

export type PanelProps = {
  /**
   * The window edge the panel is docked to: a title bar, sidebar or bottom bar. It is square, and a bar has a divider
   * on its content side. It sets the look only: position it with layout classes.
   */
  edge?: PanelEdge;
  /** Corner radius preset (default `"container"`, or `"none"` with an `edge`). */
  radius?: SurfaceRadius;
  /** Draws the pane as the host's own glass where it has one. Without it the pane has the theme's own fill. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
  accessibilityLabel?: string;
  testID?: string;
};

export function Panel(props: PanelProps) {
  const radius = (): SurfaceRadius => props.radius ?? (props.edge ? "none" : "container");
  const part = (name: PanelPart) =>
    look(panelLook, name, { edge: props.edge, radius: radius(), contrastHigh: isContrastHigh() });
  // A docked pane keeps its own divider.
  const glass = computed(() =>
    glassSurface(props.glass, {
      keepsEdge: props.edge !== undefined,
      shadow: props.edge ? "chrome" : "float",
    }),
  );
  const raised = RaisedContext();
  const surface = computed(() => paneSurface(radius(), !props.edge));
  return (
    <View
      class={cx(part("container"), props.class)}
      style={[glass()?.style ?? null, props.style ?? null]}
      accessibilityLabel={props.accessibilityLabel}
      testID={props.testID}
    >
      <If when={!glass()}>
        <If when={surface().blur}>
          <View style={surface().blur} />
        </If>
        <View
          testID={props.testID === undefined ? undefined : props.testID + "-face"}
          class={part("face")}
          style={surface().face}
        />
      </If>
      <RaisedContext.Provider value={() => raised() || !props.edge}>{props.children}</RaisedContext.Provider>
    </View>
  );
}
