// Panel: a pane of material, by default the theme's for window chrome. Docked to an edge it is a bar or sidebar; free, it
// holds floating tools or lies on a picture. The one component whose caller may name the material and adjust it. The system's
// materials take no such amounts, so ui draws an adjusted one itself.

import type { JSX, StyleProp, ViewStyle } from "nsh";

import type { MaterialIntensityValue, MaterialPreset } from "../../theme";
import {
  chromePaint,
  cx,
  isContrastHigh,
  look,
  MaterialView,
  resolveSurface,
  surfaceCornerRadius,
  windowSurface,
} from "../core";
import { type PanelEdge, panelLook, type PanelRadius } from "./look";

export type PanelProps = {
  /**
   * The window edge the panel is docked to: a title bar, sidebar or bottom bar. It is square, and a bar has a divider
   * on its content side. It sets the look only: position it with layout classes.
   */
  edge?: PanelEdge;
  /**
   * The panel lies right on the window, with nothing painted behind it (default `false`). It then shows the window's
   * backdrop, and draws its own material where there is none.
   */
  overWindow?: boolean;
  /** The material by name (default: the theme's for window chrome, docked or free). */
  material?: MaterialPreset;
  /** Thickness: a tier or `0..1` (default: that of the `MaterialScope` around it, or the app's). */
  intensity?: MaterialIntensityValue;
  /** How much of what lies behind is covered, `0..1` (default: the material's own veil). */
  cover?: number;
  /**
   * Color of what covers it, as `oklch(...)` or `var(--info)` (default: the material's own). `cover` sets its opacity;
   * an alpha in the color is ignored.
   */
  tint?: string;
  /** Blur radius in points, `0..60` (default: the material's own). */
  blur?: number;
  /** Corner radius preset (default `"container"`, or `"none"` with an `edge`). */
  radius?: PanelRadius;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
  accessibilityLabel?: string;
  testID?: string;
};

export function Panel(props: PanelProps) {
  const radius = (): PanelRadius => props.radius ?? (props.edge ? "none" : "container");
  const containerClass = (translucent: boolean) =>
    look(panelLook, "container", { edge: props.edge, radius: radius(), translucent, contrastHigh: isContrastHigh() });
  /** A material or an amount of its own is drawn, also over the window. */
  const showsWindow = () =>
    props.overWindow &&
    [props.material, props.intensity, props.cover, props.tint, props.blur].every((own) => own === undefined);
  return (
    <MaterialView
      resolve={(context) =>
        (showsWindow() ? windowSurface(context.scope) : null) ??
        resolveSurface({
          layer: props.edge ? "chrome" : "float",
          rim: !props.edge,
          // The theme colors its own material, not another one that the caller names.
          ...(props.material ? { material: props.material } : chromePaint(props.edge)),
          scope: context.scope,
          intensity: props.intensity,
          cover: props.cover,
          ...(props.tint === undefined ? {} : { tint: props.tint }),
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
