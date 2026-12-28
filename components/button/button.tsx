// Button & IconButton: nsh/base Button with automatic Promise pending tracking, in-place busy spinner,
// per-style elevation sheen, expanded state, the material of its `look`, and square/round icon buttons.

import { computed, type JSX, split, type StyleProp, Text, View, type ViewStyle } from "nsh";
import { Button as BaseButton, type ButtonProps as BaseButtonProps } from "nsh/base";

import {
  buttonMetrics,
  type ControlInteractionKind,
  type ControlMaterial,
  controlStateStyles,
  cornerCurve,
  createControlMaterial,
  createPendingPress,
  cx,
  fontWeightFor,
  ForegroundTokenContext,
  hitSlopFor,
  iconButtonSize,
  iconSize,
  look,
  MaterialFace,
  type OwnFillOptions,
  pressMotion,
  type SurfaceRender,
} from "../core";
import { Spinner } from "../spinner";
import { buttonLook, type ButtonPart, type ButtonVariant } from "./look";

type ButtonOwnProps = {
  /** What the button does, in a few words. Also its name for screen readers. */
  label: string;
  /** Runs once per press. If it returns a Promise, the button enters busy/pending state until settled. */
  onPress?: () => unknown;
  /** Semantic action intent: `primary` for a view's main action, `secondary` (default), `ghost`, or `destructive`. */
  variant?: ButtonVariant;
  /** How much of what lies behind is covered, `0..1` (default: what the label needs). Keep `primary` at `0.6` or more. */
  cover?: number;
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
  "cover",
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
  ghost: "primary-ink",
  destructive: "destructive-foreground",
};

function foregroundToken(variant: ButtonVariant, mat: SurfaceRender | null): string {
  return mat && !mat.filled ? "foreground" : FOREGROUND_TOKEN[variant];
}

function controlTone(variant: ButtonVariant): "neutral" | "primary" | "destructive" {
  if (variant === "primary") return "primary";
  if (variant === "destructive") return "destructive";
  return "neutral";
}

/** The theme's own fill of each variant. Only the quiet ones may be translucent; the others have the color of a role. */
function ownFill(variant: ButtonVariant, expanded: boolean): OwnFillOptions {
  const state = controlStateStyles(`button-${variant}` as ControlInteractionKind);
  if (variant === "secondary") return { fill: expanded ? "accent" : "secondary", hover: "accent", state };
  return variant === "ghost" && expanded ? { fill: "accent", state } : { state };
}

function ButtonBody(p: { props: ButtonProps; variant: () => ButtonVariant; material: ControlMaterial }) {
  const mat = () => p.material.render();
  const icon = computed(() => p.props.icon);
  const pending = createPendingPress(
    () => p.props.onPress,
    () => Boolean(p.props.busy),
  );
  const radius = () => buttonMetrics().radius;
  const translucent = () => Boolean(mat());
  const options = () => ({
    variant: p.variant(),
    expanded: Boolean(p.props.expanded),
    hasIcon: Boolean(icon()),
    disabled: Boolean(p.props.disabled),
    busy: pending.active(),
    translucent: translucent(),
    filled: mat()?.filled,
    shader: mat()?.path === "shader",
  });
  const part = (name: ButtonPart) => look(buttonLook, name, options());
  const state = computed(() => p.material.ownFill(ownFill(p.variant(), Boolean(p.props.expanded))));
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
        pending.active() ? undefined : (mat()?.activeStyle ?? (translucent() ? undefined : state().activeStyle))
      }
      focusVisibleStyle={state().focusVisibleStyle}
      disabledStyle={p.props.disabled ? state().disabledStyle : undefined}
      {...(mat()?.hostProps ?? {})}
      style={[
        {
          borderCurve: cornerCurve(buttonMetrics().radius),
          ...(translucent() ? mat()?.style : state().style),
          ...pressMotion(),
          ...(buttonMetrics().borderRadius !== undefined ? { borderRadius: buttonMetrics().borderRadius } : {}),
        },
        p.props.style ?? null,
      ]}
    >
      <MaterialFace material={p.material} radius={radius} class={part("face")}>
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
      </MaterialFace>
    </BaseButton>
  );
}

export function Button(props: ButtonProps) {
  const variant = () => props.variant ?? "secondary";
  const material = createControlMaterial(() => ({
    cover: props.cover,
    bare: variant() === "ghost",
    tone: controlTone(variant()),
    cornerRadius: buttonMetrics().radius,
    interactive: !props.disabled && !props.busy,
  }));
  const fgToken = () => foregroundToken(variant(), material.render());
  return (
    <ForegroundTokenContext.Provider value={fgToken}>
      <ButtonBody props={props} variant={variant} material={material} />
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
  /** Semantic action intent: `"ghost"` (default), `"secondary"`, `"primary"`, or `"destructive"`. */
  variant?: ButtonVariant;
  /** Same as on `Button`. */
  cover?: number;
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
  "cover",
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
  const pending = createPendingPress(
    () => props.onPress,
    () => Boolean(props.busy),
  );
  const radius = () => buttonMetrics().radius;
  const material = createControlMaterial(() => ({
    cover: props.cover,
    tone: controlTone(variant()),
    cornerRadius: radius(),
    bare: variant() === "ghost",
    interactive: !props.disabled && !pending.active(),
  }));
  const mat = () => material.render();
  const translucent = () => Boolean(mat());
  const options = () => ({
    variant: variant(),
    expanded: Boolean(props.expanded),
    iconOnly: true,
    disabled: Boolean(props.disabled),
    busy: pending.active(),
    translucent: translucent(),
    filled: mat()?.filled,
    shader: mat()?.path === "shader",
  });
  const part = (name: ButtonPart) => look(buttonLook, name, options());
  const side = () => iconButtonSize();
  const state = computed(() => material.ownFill(ownFill(variant(), Boolean(props.expanded))));
  const fgToken = () => foregroundToken(variant(), mat());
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
          borderCurve: cornerCurve(buttonMetrics().radius),
          width: side(),
          height: side(),
          ...(translucent() ? mat()?.style : state().style),
          ...pressMotion(),
        },
        props.style ?? null,
      ]}
    >
      <MaterialFace material={material} radius={radius} class={part("face")}>
        <ForegroundTokenContext.Provider value={fgToken}>
          <If when={pending.active()} else={<View class={part("icon")}>{props.icon}</View>}>
            <Spinner size={iconSize("sm")} />
          </If>
        </ForegroundTokenContext.Provider>
      </MaterialFace>
    </BaseButton>
  );
}
