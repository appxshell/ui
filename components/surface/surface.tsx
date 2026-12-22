// Surface: the atom that maps a declared layer (base, content, chrome, modal, float) to its
// background, edge, concentric radius, shadow and optical glass / backdrop behavior.

import { type JSX, Shader, type StyleProp, View, type ViewStyle } from "nsh";

import type { Layer } from "../../theme";
import { cx, type GlassClarity, InsideTranslucent, look, OPTICAL_GLASS_WGSL, resolveSurface } from "../core";
import { surfaceLook, type SurfaceRadius, type SurfaceVariant } from "./look";

type SurfaceCommonProps = {
  /** Which of the five stacking layers this surface belongs to (default `"content"`). */
  layer?: Layer;
  /** Corner radius preset; defaults to the layer's standard radius. */
  radius?: SurfaceRadius;
  /** Draw the layer's border or glass rim (defaults to true for content, modal, float and inset). */
  bordered?: boolean;
  /** Force a solid fill even when the theme asks for glass or system backdrop on this layer. */
  solid?: boolean;
  /** Include the layer's elevation shadow when the layer defines one (default `true`). */
  elevation?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
  accessibilityLabel?: string;
  testID?: string;
};

export type SurfaceProps =
  | (SurfaceCommonProps & {
      /** Surface form within the content plane: `"default"` (layer fill/material) or `"inset"` (recessed well). */
      variant?: "default";
      /** Optical glass clarity preset when the layer uses glass (`clear`, `regular`, `frosted`, `bar`). */
      glass?: GlassClarity;
      /** Enable interactive liquid glass response on supporting hosts (iOS 26 / macOS 27 / Android 13+). */
      interactive?: boolean;
      /**
       * Set true when mounted inside a separate popup window so macOS uses `behindWindow` and Windows enables popup
       * blur.
       */
      popup?: boolean;
    })
  | (SurfaceCommonProps & {
      /** Recessed muted well within the content plane; always renders solid without glass or popup backdrop. */
      variant: "inset";
      glass?: never;
      interactive?: never;
      popup?: never;
    });

const DEFAULT_RADIUS: Record<Layer, SurfaceRadius> = {
  base: "none",
  content: "container",
  chrome: "none",
  modal: "modal",
  float: "container",
};

const DEFAULT_BORDERED: Record<Layer, boolean> = {
  base: false,
  content: true,
  chrome: false,
  modal: true,
  float: true,
};

export function Surface(props: SurfaceProps) {
  const layer = () => props.layer ?? "content";
  const variant = (): SurfaceVariant => props.variant ?? "default";
  const isInset = () => variant() === "inset";
  const render = () =>
    resolveSurface({
      layer: layer(),
      host: !isInset() && props.popup ? "popup" : "view",
      clarity: isInset() ? undefined : props.glass,
      solid: (props.solid ?? false) || isInset(),
      interactive: isInset() ? false : (props.interactive ?? false),
      elevation: props.elevation ?? true,
    });
  const containerClass = () =>
    look(surfaceLook, "container", {
      layer: layer(),
      variant: variant(),
      radius: props.radius ?? (isInset() ? "container" : DEFAULT_RADIUS[layer()]),
      bordered: props.bordered ?? (isInset() ? true : DEFAULT_BORDERED[layer()]),
      translucent: render().translucent,
    });

  return (
    <If
      when={render().path === "shader"}
      else={
        <If
          when={render().translucent}
          else={
            <View
              accessibilityLabel={props.accessibilityLabel}
              testID={props.testID}
              class={cx(containerClass(), props.class)}
              style={[render().style, props.style ?? null]}
            >
              {props.children}
            </View>
          }
        >
          <View
            accessibilityLabel={props.accessibilityLabel}
            testID={props.testID}
            class={cx(containerClass(), props.class)}
            style={[render().style, props.style ?? null]}
            {...render().hostProps}
          >
            <If when={render().setsInsideTranslucent ?? true} else={props.children}>
              <InsideTranslucent.Provider value={true}>{props.children}</InsideTranslucent.Provider>
            </If>
          </View>
        </If>
      }
    >
      <Shader
        source={OPTICAL_GLASS_WGSL}
        uniforms={render().shaderUniforms}
        paused
        accessibilityLabel={props.accessibilityLabel}
        testID={props.testID}
        class={cx(containerClass(), props.class)}
        style={[render().style, props.style ?? null]}
      >
        <InsideTranslucent.Provider value={true}>{props.children}</InsideTranslucent.Provider>
      </Shader>
    </If>
  );
}
