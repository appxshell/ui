// Button & IconButton: nsh/base Button with automatic Promise pending tracking, in-place busy spinner,
// per-style elevation sheen, expanded state, optional orthogonal optical `material`, and square/round icon buttons.

import { computed, type JSX, Shader, signal, split, type StyleProp, Text, token, View, type ViewStyle } from "nsh";
import { Button as BaseButton, type ButtonProps as BaseButtonProps } from "nsh/base";

import type { MaterialProp } from "../../theme";
import {
  buttonMetrics,
  type ControlInteractionKind,
  controlStateStyles,
  cornerCurve,
  createPendingPress,
  cx,
  fontWeightFor,
  ForegroundTokenContext,
  hitSlopFor,
  iconButtonSize,
  iconSize,
  look,
  pressMotion,
  resolveControlMaterial,
  SURFACE_MATERIAL_WGSL,
  type SurfaceRender,
} from "../core";
import { Spinner } from "../spinner";
import { buttonLook, type ButtonPart, type ButtonVariant } from "./look";

type ButtonOwnProps = {
  /** What the button does, in a few words. Also its name for screen readers. */
  label: string;
  /** Runs once per press. If it returns a Promise, the button enters busy/pending state until settled. */
  onPress?: () => unknown;
  /**
   * Semantic action intent: `primary` for a view's main action, `secondary` (default), `outline`, `ghost`, or
   * `destructive`.
   */
  variant?: ButtonVariant;
  /**
   * Optional optical material rendered behind the button (`true`, `"glass"`, `"glass-clear"`, `"mist"`, `"frosted"`,
   * `"acrylic"`, `"smoked"`, `"mica"`, or a `MaterialOptions` config). Orthogonal to `variant`: `primary` and
   * `destructive` automatically derive matching semantic glass tints unless overridden.
   */
  material?: MaterialProp;
  /** An icon before the label. */
  icon?: JSX.Element;
  /** Keeps the active/hover fill while an anchored menu or popover is open. */
  expanded?: boolean;
  disabled?: boolean;
  /** Its action is running: shows a centered spinner without changing width, and refuses presses. */
  busy?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
};

const BUTTON_KEYS = [
  "label",
  "onPress",
  "variant",
  "material",
  "icon",
  "expanded",
  "disabled",
  "busy",
  "class",
  "style",
  "accessibilityLabel",
  "accessibilityHint",
  "testID",
  "selected",
  "selectedStyle",
  "children",
  "hitSlop",
  "classList",
  "hoverStyle",
  "activeStyle",
  "focusStyle",
  "focusWithinStyle",
  "focusVisibleStyle",
  "disabledStyle",
] as const;

export type ButtonProps = Omit<BaseButtonProps, (typeof BUTTON_KEYS)[number]> & ButtonOwnProps;

const FOREGROUND_TOKEN: Record<ButtonVariant, string> = {
  primary: "primary-foreground",
  secondary: "secondary-foreground",
  outline: "foreground",
  ghost: "primary-ink",
  destructive: "destructive-foreground",
};

const FULL_BLEED_SHADER: ViewStyle = {
  position: "absolute",
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  pointerEvents: "none",
};

function buttonCornerRadius(iconOnly: boolean): number {
  const override = buttonMetrics().borderRadius;
  const raw = override ?? Number.parseFloat(String(token("button-radius")));
  const cap = iconOnly ? iconButtonSize() / 2 : 20;
  return Number.isFinite(raw) && raw >= 0 ? Math.min(raw, cap) : 8;
}

function controlTone(variant: ButtonVariant): "neutral" | "primary" | "destructive" {
  if (variant === "primary") return "primary";
  if (variant === "destructive") return "destructive";
  return "neutral";
}

function MaterialLayers(p: { render: () => SurfaceRender | null; radius: () => number; onShaderError: () => void }) {
  return (
    <>
      <If when={p.render()?.path === "shader" ? p.render() : null}>
        {(mat) => (
          <>
            <If when={mat().shaderPreBlur}>
              {(pre) => (
                <Shader
                  source={pre().source}
                  uniforms={pre().uniforms}
                  renderScale={pre().renderScale}
                  paused
                  onError={p.onShaderError}
                  style={{ ...FULL_BLEED_SHADER, borderRadius: p.radius(), borderCurve: cornerCurve() }}
                />
              )}
            </If>
            <Shader
              source={SURFACE_MATERIAL_WGSL}
              uniforms={mat().shaderUniforms}
              renderScale={mat().shaderRenderScale}
              paused
              onError={p.onShaderError}
              style={{ ...FULL_BLEED_SHADER, borderRadius: p.radius(), borderCurve: cornerCurve() }}
            />
          </>
        )}
      </If>
      <If when={p.render()?.cssBackdropClipStyle}>
        {(clip) => (
          <View style={clip()}>
            <View style={p.render()?.cssBackdropStyle} />
            <If when={p.render()?.cssBackdropCoreStyle}>
              <View style={p.render()?.cssBackdropCoreStyle} />
            </If>
          </View>
        )}
      </If>
      <If when={p.render()?.cssSheenOverlayStyle}>{(sheen) => <View style={sheen()} />}</If>
    </>
  );
}

function ButtonBody(p: {
  props: ButtonProps;
  variant: () => ButtonVariant;
  mat: () => SurfaceRender | null;
  onShaderError: () => void;
}) {
  const icon = computed(() => p.props.icon);
  const pending = createPendingPress(
    () => p.props.onPress,
    () => Boolean(p.props.busy),
  );
  const radius = () => buttonCornerRadius(false);
  const translucent = () => Boolean(p.mat());
  const options = () => ({
    variant: p.variant(),
    expanded: Boolean(p.props.expanded),
    hasIcon: Boolean(icon()),
    disabled: Boolean(p.props.disabled),
    busy: pending.active(),
    translucent: translucent(),
  });
  const part = (name: ButtonPart) => look(buttonLook, name, options());
  const state = computed(() => controlStateStyles(`button-${p.variant()}` as ControlInteractionKind));
  const [, rest] = split(p.props as BaseButtonProps & ButtonOwnProps, BUTTON_KEYS);

  return (
    <BaseButton
      {...rest}
      {...pending.pressProps()}
      disabled={p.props.disabled || pending.active()}
      busy={pending.active()}
      expanded={p.props.expanded}
      accessibilityLabel={p.props.accessibilityLabel}
      accessibilityHint={p.props.accessibilityHint}
      hitSlop={hitSlopFor()}
      testID={p.props.testID}
      class={cx(part("container"), p.props.class)}
      hoverStyle={pending.active() || translucent() ? undefined : state().hoverStyle}
      activeStyle={
        pending.active() ? undefined : (p.mat()?.activeStyle ?? (translucent() ? undefined : state().activeStyle))
      }
      focusVisibleStyle={state().focusVisibleStyle}
      disabledStyle={p.props.disabled ? state().disabledStyle : undefined}
      {...(p.mat()?.hostProps ?? {})}
      style={[
        {
          borderCurve: cornerCurve(),
          ...(translucent() ? p.mat()?.style : state().style),
          ...pressMotion(),
          ...(buttonMetrics().borderRadius !== undefined ? { borderRadius: buttonMetrics().borderRadius } : {}),
        },
        p.props.style ?? null,
      ]}
    >
      <MaterialLayers render={p.mat} radius={radius} onShaderError={p.onShaderError} />
      <If when={icon()}>
        {(el) => (
          <View class={part("icon")} style={pending.active() ? { opacity: 0 } : undefined}>
            {el()}
          </View>
        )}
      </If>
      <Text
        class={part("label")}
        style={{
          fontWeight: fontWeightFor("label"),
          opacity: pending.active() ? 0 : 1,
        }}
      >
        {p.props.label}
      </Text>
      <If when={pending.active()}>
        <View class={part("spinnerOverlay")}>
          <Spinner size={iconSize("sm")} accessibilityLabel={p.props.label} />
        </View>
      </If>
    </BaseButton>
  );
}

export function Button(props: ButtonProps) {
  const variant = () => props.variant ?? "secondary";
  const shaderRefused = signal(false);
  const mat = computed(() =>
    resolveControlMaterial({
      material: props.material,
      tone: controlTone(variant()),
      cornerRadius: buttonCornerRadius(false),
      interactive: !props.disabled && !props.busy,
      allowShader: !shaderRefused(),
    }),
  );
  const fgToken = () => (mat() ? "foreground" : FOREGROUND_TOKEN[variant()]);
  return (
    <ForegroundTokenContext.Provider value={fgToken}>
      <ButtonBody props={props} variant={variant} mat={mat} onShaderError={() => shaderRefused.set(true)} />
    </ForegroundTokenContext.Provider>
  );
}

type IconButtonOwnProps = {
  /** Icon element to display centered inside the button. */
  icon: JSX.Element;
  /** Required accessible name since icon-only buttons have no visible text label. */
  accessibilityLabel: string;
  /** Runs once per press. Supports returning a Promise for automatic pending state. */
  onPress?: () => unknown;
  /** Semantic action intent: `"ghost"` (default), `"secondary"`, `"outline"`, `"primary"`, or `"destructive"`. */
  variant?: ButtonVariant;
  /** Optional optical material rendered behind the button (`true`, `"glass"`, `"glass-clear"`, or `MaterialOptions`). */
  material?: MaterialProp;
  expanded?: boolean;
  disabled?: boolean;
  busy?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const ICON_BUTTON_KEYS = [
  "icon",
  "accessibilityLabel",
  "onPress",
  "variant",
  "material",
  "expanded",
  "disabled",
  "busy",
  "class",
  "style",
  "testID",
  "selected",
  "selectedStyle",
  "children",
  "hitSlop",
  "classList",
  "hoverStyle",
  "activeStyle",
  "focusStyle",
  "focusWithinStyle",
  "focusVisibleStyle",
  "disabledStyle",
] as const;

export type IconButtonProps = Omit<BaseButtonProps, (typeof ICON_BUTTON_KEYS)[number]> & IconButtonOwnProps;

export function IconButton(props: IconButtonProps) {
  const variant = () => props.variant ?? "ghost";
  const shaderRefused = signal(false);
  const pending = createPendingPress(
    () => props.onPress,
    () => Boolean(props.busy),
  );
  const radius = () => buttonCornerRadius(true);
  const mat = computed(() =>
    resolveControlMaterial({
      material: props.material,
      tone: controlTone(variant()),
      cornerRadius: radius(),
      interactive: !props.disabled && !pending.active(),
      allowShader: !shaderRefused(),
    }),
  );
  const translucent = () => Boolean(mat());
  const options = () => ({
    variant: variant(),
    expanded: Boolean(props.expanded),
    iconOnly: true,
    disabled: Boolean(props.disabled),
    busy: pending.active(),
    translucent: translucent(),
  });
  const part = (name: ButtonPart) => look(buttonLook, name, options());
  const side = () => iconButtonSize();
  const state = computed(() => controlStateStyles(`button-${variant()}` as ControlInteractionKind));
  const fgToken = () => (translucent() ? "foreground" : FOREGROUND_TOKEN[variant()]);
  const [, rest] = split(props as BaseButtonProps & IconButtonOwnProps, ICON_BUTTON_KEYS);

  return (
    <BaseButton
      {...rest}
      {...pending.pressProps()}
      disabled={props.disabled || pending.active()}
      busy={pending.active()}
      expanded={props.expanded}
      accessibilityLabel={props.accessibilityLabel}
      hitSlop={hitSlopFor()}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      hoverStyle={pending.active() || translucent() ? undefined : state().hoverStyle}
      activeStyle={
        pending.active() ? undefined : (mat()?.activeStyle ?? (translucent() ? undefined : state().activeStyle))
      }
      focusVisibleStyle={state().focusVisibleStyle}
      disabledStyle={props.disabled ? state().disabledStyle : undefined}
      {...(mat()?.hostProps ?? {})}
      style={[
        {
          borderCurve: cornerCurve(),
          width: side(),
          height: side(),
          ...(translucent() ? mat()?.style : state().style),
          ...pressMotion(),
        },
        props.style ?? null,
      ]}
    >
      <MaterialLayers render={mat} radius={radius} onShaderError={() => shaderRefused.set(true)} />
      <ForegroundTokenContext.Provider value={fgToken}>
        <If when={pending.active()} else={<View class={part("icon")}>{props.icon}</View>}>
          <Spinner size={iconSize("sm")} />
        </If>
      </ForegroundTokenContext.Provider>
    </BaseButton>
  );
}
