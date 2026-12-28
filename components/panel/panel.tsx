// Panel: a pane of material that lies on a picture or video and holds text and controls.
// The one component whose caller names the material.

import type { JSX, StyleProp, ViewStyle } from "nsh";

import type { MaterialPreset } from "../../theme";
import { cx, look, MaterialView, resolveSurface, surfaceCornerRadius } from "../core";
import { panelLook, type PanelRadius } from "./look";

export type PanelProps = {
  /** The material by name (default: the theme's for floating layers). Its base follows the look of the scope or app. */
  material?: MaterialPreset;
  /** How much of what lies behind is covered, `0..1` (default: the material's own veil). */
  cover?: number;
  /**
   * Blur radius in points, `0..60` (default: the material's own). The system's materials have no such setting, so ui
   * draws the material itself.
   */
  blur?: number;
  /** Corner radius preset (default `"container"`). */
  radius?: PanelRadius;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
  accessibilityLabel?: string;
  testID?: string;
};

export function Panel(props: PanelProps) {
  const radius = (): PanelRadius => props.radius ?? "container";
  const containerClass = (translucent: boolean) => look(panelLook, "container", { radius: radius(), translucent });
  return (
    <MaterialView
      resolve={(context) =>
        resolveSurface({
          layer: "float",
          material: props.material,
          scope: context.scope,
          cover: props.cover,
          blur: props.blur,
          cornerRadius: surfaceCornerRadius(radius()),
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
