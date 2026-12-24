// MaterialView: the one place a resolved material becomes views (native, WGSL shader, CSS blur or solid).
// Internal: it knows no layer, edge or shape. Components resolve their own layer and pass the look.

import { computed, type JSX, Shader, signal, type StyleProp, View, type ViewStyle } from "nsh";

import { InsideTranslucent, SURFACE_MATERIAL_WGSL, type SurfaceRender } from "./material";
import { createPressGlow } from "./motion";

export type MaterialResolveContext = {
  /** Whether a translucent ancestor already draws a material: pass it to `resolveSurface({ nested })`. */
  nested: boolean;
  /** False once the host refused the shader: pass it to `resolveSurface({ allowShader })`. */
  allowShader: boolean;
};

export type MaterialViewProps = {
  /** Resolves the material, usually through `resolveSurface()` with the component's own layer. */
  resolve: (context: MaterialResolveContext) => SurfaceRender;
  /** The component's classes; `translucent` is false when it must draw its own opaque background and edge. */
  look: (translucent: boolean) => string;
  /** Press-reactive swell and highlight. Pass the same value to `resolveSurface({ interactive })`. */
  interactive?: boolean;
  /** Called when the host refuses the shader, just before the material is resolved again without it. */
  onShaderRefused?: () => void;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
  accessibilityLabel?: string;
  testID?: string;
};

const ALWAYS_TRANSLUCENT = () => true;

/** The CSS backend's blur layers and sheen, drawn behind the content. Empty for every other backend. */
export function MaterialBackdrop(props: { render: SurfaceRender | null }) {
  return (
    <>
      <If when={props.render?.cssBackdropClipStyle}>
        {(clip) => (
          <View style={clip()}>
            <View style={props.render?.cssBackdropStyle} />
            <If when={props.render?.cssBackdropCoreStyle}>
              <View style={props.render?.cssBackdropCoreStyle} />
            </If>
          </View>
        )}
      </If>
      <If when={props.render?.cssSheenOverlayStyle}>{(sheen) => <View style={sheen()} />}</If>
    </>
  );
}

export function MaterialView(props: MaterialViewProps) {
  const insideTranslucent = InsideTranslucent();
  const pressGlow = createPressGlow(() => Boolean(props.interactive));
  const shaderRefused = signal(false);
  const render = computed(() => props.resolve({ nested: insideTranslucent(), allowShader: !shaderRefused() }));
  const viewStyle = (): StyleProp<ViewStyle> => [render().style, pressGlow.swellStyle() ?? null, props.style ?? null];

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
              class={props.look(false)}
              style={viewStyle()}
            >
              {props.children}
            </View>
          }
        >
          <View
            accessibilityLabel={props.accessibilityLabel}
            testID={props.testID}
            class={props.look(true)}
            style={viewStyle()}
            activeStyle={render().activeStyle}
            {...render().hostProps}
          >
            <MaterialBackdrop render={render()} />
            <If when={render().setsInsideTranslucent ?? true} else={props.children}>
              <InsideTranslucent.Provider value={ALWAYS_TRANSLUCENT}>{props.children}</InsideTranslucent.Provider>
            </If>
          </View>
        </If>
      }
    >
      {/* Children go inside the shader: iOS leaves only the reader's own view out of `sample_backdrop`. */}
      <Shader
        {...pressGlow.pressProps()}
        source={SURFACE_MATERIAL_WGSL}
        uniforms={
          render().shaderUniforms
            ? { ...render().shaderUniforms, glow: pressGlow.amount, glow_x: pressGlow.x, glow_y: pressGlow.y }
            : undefined
        }
        renderScale={render().shaderRenderScale}
        paused
        onError={() => {
          props.onShaderRefused?.();
          shaderRefused.set(true);
        }}
        accessibilityLabel={props.accessibilityLabel}
        testID={props.testID}
        class={props.look(true)}
        style={[{ position: "relative" }, viewStyle()]}
      >
        <InsideTranslucent.Provider value={ALWAYS_TRANSLUCENT}>{props.children}</InsideTranslucent.Provider>
      </Shader>
    </If>
  );
}
