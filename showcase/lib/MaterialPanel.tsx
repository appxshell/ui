// A block drawn with one material: the timer's controls and the website's display blocks. xshell-ui exports
// no such container, nor what draws a material on this host, so this is the one showcase file the gate lets import
// components/core.

import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { MaterialPath, MaterialPreset } from "xshell-ui";

import { cx, MaterialView, resolveSurface, surfaceCornerRadius } from "../../components/core";

/** What really draws the theme's bars or its overlays here, which may not be the renderer that was asked for. */
export const drawnBy = (part: "bar" | "overlay"): MaterialPath =>
  part === "bar"
    ? resolveSurface({ layer: "chrome", nested: false }).path
    : resolveSurface({ layer: "float", nested: false, host: "popup" }).path;

export function MaterialPanel(props: {
  /** A named material; the theme's float material when omitted. */
  material?: MaterialPreset;
  /** Corner radius in points; the theme's modal radius when omitted. */
  radius?: number;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
  testID?: string;
}) {
  const radius = () => props.radius ?? surfaceCornerRadius("modal");
  return (
    <MaterialView
      testID={props.testID}
      resolve={(context) =>
        resolveSurface({
          layer: "float",
          material: props.material,
          cornerRadius: radius(),
          nested: context.nested,
          allowShader: context.allowShader,
        })
      }
      look={(translucent) =>
        cx(
          translucent
            ? "relative overflow-hidden"
            : "bg-layer-float-bg border-layer-float-border border-(length:--stroke-hairline)",
          props.class,
        )
      }
      style={[{ borderRadius: radius() }, props.style ?? null]}
    >
      {props.children}
    </MaterialView>
  );
}
