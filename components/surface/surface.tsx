// Surface: the atom that maps a declared layer (base, content, chrome, modal, float) to its
// background, edge, concentric radius, shadow and cross-platform backdrop (Native / WGSL / CSS / solid).

import { computed, type JSX, Shader, signal, type StyleProp, View, type ViewRef, type ViewStyle } from "nsh";

import type { Layer, MaterialProp, ProgressiveBlurEdge } from "../../theme";
import {
  cornerCurve,
  createPressGlow,
  cx,
  type DragDropProps,
  type FileDropProps,
  InsideTranslucent,
  look,
  resolveProgressiveBlur,
  resolveSurface,
  SURFACE_MATERIAL_WGSL,
  surfaceCornerRadius,
} from "../core";
import { surfaceLook, type SurfaceRadius, type SurfaceVariant } from "./look";

const FULL_BLEED_SHADER: ViewStyle = {
  position: "absolute",
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  pointerEvents: "none",
};

type SurfaceCommonProps = DragDropProps &
  FileDropProps & {
    /** Which of the five stacking layers this surface belongs to (default `"content"`). */
    layer?: Layer;
    /** Corner radius preset; defaults to the layer's standard radius. */
    radius?: SurfaceRadius;
    /** Draw the layer's border or glass rim (defaults to true for content, modal, float and inset). */
    bordered?: boolean;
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
      /**
       * Unified optical material configuration: `boolean` (`false` forces opaque solid), named preset shorthand
       * (`"glass"`, `"glass-clear"`, `"mist"`, `"frosted"`, `"acrylic"`, `"smoked"`, `"mica"`, `"none"`), or a
       * `MaterialOptions` object (`kind`, `clarity`, `intensity`, `tint`, `backend`, plus fine-grained optics).
       */
      material?: MaterialProp;
      /**
       * Enable press-reactive liquid swell (1.03×) and luminous highlight across Native (iOS 26+, macOS 27+, Android
       * 13+), WGSL, and CSS; keep false for static containers. On iOS/macOS, interactive glass absorbs touches and
       * should not be placed on scrollable headers.
       */
      interactive?: boolean;
      /**
       * Set true when mounted inside a separate popup window so macOS uses `behindWindow` and Windows enables popup
       * blur.
       */
      popup?: boolean;
    })
  | (SurfaceCommonProps & {
      /** Recessed muted well within the content plane; always renders solid without optical material or popup blending. */
      variant: "inset";
      material?: never;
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

const ALWAYS_TRANSLUCENT = () => true;

export function Surface(props: SurfaceProps) {
  const insideTranslucent = InsideTranslucent();
  const layer = () => props.layer ?? "content";
  const variant = (): SurfaceVariant => props.variant ?? "default";
  const isInset = () => variant() === "inset";
  const isInteractive = () => !isInset() && Boolean(props.interactive);
  const resolvedRadius = (): SurfaceRadius => props.radius ?? (isInset() ? "container" : DEFAULT_RADIUS[layer()]);
  const pressGlow = createPressGlow(isInteractive);
  const shaderRefused = signal(false);
  const render = computed(() =>
    resolveSurface({
      layer: layer(),
      material: isInset() ? false : props.material,
      host: !isInset() && props.popup ? "popup" : "view",
      cornerRadius: surfaceCornerRadius(resolvedRadius()),
      interactive: isInteractive(),
      elevation: props.elevation ?? true,
      nested: insideTranslucent(),
      allowShader: !shaderRefused(),
    }),
  );
  const dndProps = () => ({
    dragValue: props.dragValue,
    dragPreview: props.dragPreview,
    canDrop: props.canDrop,
    onDragEnter: props.onDragEnter,
    onDragOver: props.onDragOver,
    onDragLeave: props.onDragLeave,
    onDrop: props.onDrop,
    onFileDragEnter: props.onFileDragEnter,
    onFileDragLeave: props.onFileDragLeave,
    onFileDrop: props.onFileDrop,
  });
  const containerClass = () =>
    look(surfaceLook, "container", {
      layer: layer(),
      variant: variant(),
      radius: resolvedRadius(),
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
              style={[render().style, pressGlow.swellStyle() ?? null, props.style ?? null]}
              {...dndProps()}
            >
              {props.children}
            </View>
          }
        >
          <View
            accessibilityLabel={props.accessibilityLabel}
            testID={props.testID}
            class={cx(containerClass(), props.class)}
            style={[render().style, pressGlow.swellStyle() ?? null, props.style ?? null]}
            activeStyle={render().activeStyle}
            {...render().hostProps}
            {...dndProps()}
          >
            <If when={render().cssBackdropClipStyle}>
              {(clip) => (
                <View style={clip()}>
                  <View style={render().cssBackdropStyle} />
                  <If when={render().cssBackdropCoreStyle}>
                    <View style={render().cssBackdropCoreStyle} />
                  </If>
                </View>
              )}
            </If>
            <If when={render().cssSheenOverlayStyle}>{(sheen) => <View style={sheen()} />}</If>
            <If when={render().setsInsideTranslucent ?? true} else={props.children}>
              <InsideTranslucent.Provider value={ALWAYS_TRANSLUCENT}>{props.children}</InsideTranslucent.Provider>
            </If>
          </View>
        </If>
      }
    >
      <View
        {...pressGlow.pressProps()}
        {...dndProps()}
        accessibilityLabel={props.accessibilityLabel}
        testID={props.testID}
        class={cx(containerClass(), props.class)}
        style={[{ position: "relative" }, render().style, pressGlow.swellStyle() ?? null, props.style ?? null]}
      >
        <If when={render().shaderPreBlur}>
          {(pre) => (
            <Shader
              source={pre().source}
              uniforms={pre().uniforms}
              renderScale={pre().renderScale}
              paused
              onError={() => shaderRefused.set(true)}
              style={{
                ...FULL_BLEED_SHADER,
                borderRadius: surfaceCornerRadius(resolvedRadius()),
                borderCurve: cornerCurve(),
              }}
            />
          )}
        </If>
        <Shader
          source={SURFACE_MATERIAL_WGSL}
          uniforms={
            render().shaderUniforms
              ? {
                  ...render().shaderUniforms,
                  glow: pressGlow.amount,
                  glow_x: pressGlow.x,
                  glow_y: pressGlow.y,
                }
              : undefined
          }
          renderScale={render().shaderRenderScale}
          paused
          onError={() => shaderRefused.set(true)}
          style={{
            ...FULL_BLEED_SHADER,
            borderRadius: surfaceCornerRadius(resolvedRadius()),
            borderCurve: cornerCurve(),
          }}
        />
        <InsideTranslucent.Provider value={ALWAYS_TRANSLUCENT}>{props.children}</InsideTranslucent.Provider>
      </View>
    </If>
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

const PROGRESSIVE_LOOK_OPTS = {
  layer: "chrome" as const,
  variant: "default" as const,
  radius: "none" as const,
  bordered: false,
  translucent: true,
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
  const rootClass = () => look(surfaceLook, "progressive", PROGRESSIVE_LOOK_OPTS);
  const contentClass = () => look(surfaceLook, "progressiveContent", PROGRESSIVE_LOOK_OPTS);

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
