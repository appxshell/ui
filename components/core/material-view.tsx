// MaterialView: the one place a resolved material becomes views (native, WGSL shader, CSS blur or solid).
// Internal: it knows no layer, edge or shape. Components resolve their own layer and pass the look.

import { computed, type JSX, Shader, signal, type StyleProp, View, type ViewStyle } from "nsh";

import {
  type ControlTone,
  type OwnFillOptions,
  resolveControlMaterial,
  type ResolveControlMaterialOptions,
  resolveOwnFill,
} from "./control-material";
import { type ControlInteractionProps, cornerCurve } from "./faces";
import type { SurfaceRender } from "./material-plan";
import { InsideTranslucent, MaterialScopeContext, type ScopedMaterial } from "./material-scope";
import { SURFACE_MATERIAL_WGSL } from "./material-shader";
import { createPressGlow } from "./motion";
import { type PopupChromeProps, popupChromeProps } from "./overlay-chrome";

type MaterialResolveContext = {
  /** Whether a translucent ancestor already draws a material: pass it to `resolveSurface({ nested })`. */
  nested: boolean;
  /** False once the host refused the shader: pass it to `resolveSurface({ allowShader })`. */
  allowShader: boolean;
  /** The settings of the `MaterialScope` around it: pass them to `resolveSurface({ scope })`. */
  scope: ScopedMaterial;
};

export type MaterialScopeProps = ScopedMaterial & { children?: JSX.Element };

/**
 * Material settings for one region: every control and `Panel` inside follows them instead of the app's. A field left
 * out follows the scope around it, then `Preferences.material`. Popups opened from the region follow it too; Dialog,
 * Sheet, Toast and Tooltip follow the app.
 */
export function MaterialScope(props: MaterialScopeProps) {
  const outer = MaterialScopeContext();
  const settings = (): ScopedMaterial => ({
    intensity: props.intensity ?? outer().intensity,
    backend: props.backend ?? outer().backend,
  });
  return <MaterialScopeContext.Provider value={settings}>{props.children}</MaterialScopeContext.Provider>;
}

const NO_SCOPE: ScopedMaterial = {};

/** The chrome of a popup, which follows the scope around it. Call it in the component body. */
export function createPopupChrome(slot: "popover" | "menu"): () => PopupChromeProps {
  const nested = InsideTranslucent();
  const outer = MaterialScopeContext();
  return computed(() => popupChromeProps(slot, { scope: outer(), nested: nested() }));
}

/** The content of an overlay: solid parts on its material. `scope` is that of a popup; other overlays follow the app. */
export function OverlayMaterial(props: { translucent: boolean; scope?: ScopedMaterial; children?: JSX.Element }) {
  return (
    <InsideTranslucent.Provider value={() => props.translucent}>
      <MaterialScopeContext.Provider value={() => props.scope ?? NO_SCOPE}>
        {props.children}
      </MaterialScopeContext.Provider>
    </InsideTranslucent.Provider>
  );
}

type MaterialViewProps = {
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
function MaterialBackdrop(props: { render: SurfaceRender | null }) {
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

/** Shows the material's plain fill until the shader has drawn, so that text never lies on the bare page meanwhile. */
function createShaderPlaceholder() {
  const drawn = signal(false);
  return {
    onReady: () => drawn.set(true),
    style: (render: SurfaceRender): ViewStyle =>
      drawn() || !render.shaderPlaceholder ? {} : { backgroundColor: render.shaderPlaceholder },
  };
}

export type ControlMaterial = {
  /** The material behind the control, or null where it draws the theme's own fill. */
  render: () => SurfaceRender | null;
  /** Whether a material lies behind its text, its own or one around it. Muted text is made for the page, not for that. */
  overMaterial: () => boolean;
  /** The styles of the control in the theme's own fill, frosted where that fill is translucent. */
  ownFill: (options: OwnFillOptions) => ControlInteractionProps;
  /** Resolves again without WGSL, once the host refused the shader. */
  refuseShader: () => void;
};

/** What stays solid whatever its `cover`, so that a state never depends on the page. */
const SOLID_TONES: ReadonlySet<ControlTone | undefined> = new Set(["selected", "primary", "destructive"]);

/**
 * Follows a control's `cover` and the scope around it. Call it in the component body and draw the content in a
 * `MaterialFace`.
 */
export function createControlMaterial(
  options: () => Omit<ResolveControlMaterialOptions, "nested" | "allowShader" | "scope">,
): ControlMaterial {
  const nested = InsideTranslucent();
  const scope = MaterialScopeContext();
  const shaderRefused = signal(false);
  const render = computed(() =>
    resolveControlMaterial({ ...options(), scope: scope(), nested: nested(), allowShader: !shaderRefused() }),
  );
  return {
    render,
    overMaterial: () => render() !== null || nested(),
    ownFill: (own) => {
      const { cover, tone } = options();
      return resolveOwnFill({ ...own, cover: SOLID_TONES.has(tone) ? undefined : cover, nested: nested() });
    },
    refuseShader: () => shaderRefused.set(true),
  };
}

type MaterialFaceProps = {
  material: ControlMaterial;
  /** Corner radius of the control in points. */
  radius: () => number;
  /** Layout of the content, for the view that holds it when WGSL draws the material. */
  class: string;
  /** Padding around the content, for a control whose padding is not a class. */
  style?: ViewStyle;
  /** The content takes presses of its own (segments, an input). Otherwise they all go to the control. */
  pressable?: boolean;
  children?: JSX.Element;
};

/**
 * A control's content on its material. The WGSL backend holds the content inside the `<Shader>`: iOS leaves only the
 * reader's own view out of `sample_backdrop`, so a label beside it would be refracted into the glass.
 */
export function MaterialFace(props: MaterialFaceProps) {
  const nested = InsideTranslucent();
  const render = () => props.material.render();
  const placeholder = createShaderPlaceholder();
  return (
    <InsideTranslucent.Provider value={() => Boolean(render()?.translucent) || nested()}>
      <If
        when={render()?.path === "shader" ? render() : null}
        else={
          <>
            <MaterialBackdrop render={render()} />
            {props.children}
          </>
        }
      >
        {(mat) => (
          <Shader
            source={SURFACE_MATERIAL_WGSL}
            uniforms={mat().shaderUniforms}
            onReady={placeholder.onReady}
            onError={() => props.material.refuseShader()}
            class={props.class}
            style={{
              ...(props.pressable ? {} : { pointerEvents: "none" }),
              ...placeholder.style(mat()),
              ...props.style,
              borderRadius: props.radius(),
              borderCurve: cornerCurve(props.radius()),
            }}
          >
            {props.children}
          </Shader>
        )}
      </If>
    </InsideTranslucent.Provider>
  );
}

/** The content of a track, whose groove is all in the style of the control itself: no backend adds a view to it. */
export function MaterialGroove(props: { material: ControlMaterial; children?: JSX.Element }) {
  const nested = InsideTranslucent();
  return (
    <InsideTranslucent.Provider value={() => Boolean(props.material.render()?.translucent) || nested()}>
      {props.children}
    </InsideTranslucent.Provider>
  );
}

export function MaterialView(props: MaterialViewProps) {
  const insideTranslucent = InsideTranslucent();
  const scope = MaterialScopeContext();
  const pressGlow = createPressGlow(() => Boolean(props.interactive));
  const shaderRefused = signal(false);
  const placeholder = createShaderPlaceholder();
  const render = computed(() =>
    props.resolve({ nested: insideTranslucent(), allowShader: !shaderRefused(), scope: scope() }),
  );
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
            <InsideTranslucent.Provider value={ALWAYS_TRANSLUCENT}>{props.children}</InsideTranslucent.Provider>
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
        onReady={placeholder.onReady}
        onError={() => {
          props.onShaderRefused?.();
          shaderRefused.set(true);
        }}
        accessibilityLabel={props.accessibilityLabel}
        testID={props.testID}
        class={props.look(true)}
        style={[{ position: "relative" }, placeholder.style(render()), viewStyle()]}
      >
        <InsideTranslucent.Provider value={ALWAYS_TRANSLUCENT}>{props.children}</InsideTranslucent.Provider>
      </Shader>
    </If>
  );
}
