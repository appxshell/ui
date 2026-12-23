// Button & IconButton: nsh/base Button with automatic Promise pending tracking, in-place busy spinner,
// per-style elevation sheen, expanded state, and square/round icon-only buttons.

import { type JSX, type StyleProp, Text, View, type ViewStyle } from "nsh";
import { Button as BaseButton } from "nsh/base";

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
} from "../core";
import { Spinner } from "../spinner";
import { buttonLook, type ButtonPart, type ButtonVariant } from "./look";

export type ButtonProps = {
  /** What the button does, in a few words. Also its name for screen readers. */
  label: string;
  /** Runs once per press. If it returns a Promise, the button enters busy/pending state until settled. */
  onPress?: () => unknown;
  /** `primary` for a view's main action, `secondary` (default), `outline`, `ghost`, or `destructive`. */
  variant?: ButtonVariant;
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

const FOREGROUND_TOKEN: Record<ButtonVariant, string> = {
  primary: "primary-foreground",
  secondary: "secondary-foreground",
  outline: "foreground",
  ghost: "primary-ink",
  destructive: "destructive-foreground",
};

export function Button(props: ButtonProps) {
  const variant = () => props.variant ?? "secondary";
  const pending = createPendingPress(
    () => props.onPress,
    () => Boolean(props.busy),
  );
  const options = () => ({
    variant: variant(),
    expanded: Boolean(props.expanded),
    hasIcon: Boolean(props.icon),
    disabled: Boolean(props.disabled),
    busy: pending.active(),
  });
  const part = (name: ButtonPart) => look(buttonLook, name, options());
  const state = () => controlStateStyles(`button-${variant()}` as ControlInteractionKind);
  const fgToken = () => FOREGROUND_TOKEN[variant()];

  return (
    <BaseButton
      {...pending.pressProps()}
      disabled={props.disabled || pending.active()}
      busy={pending.active()}
      expanded={props.expanded}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityHint={props.accessibilityHint}
      hitSlop={hitSlopFor()}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      hoverStyle={pending.active() ? undefined : state().hoverStyle}
      activeStyle={pending.active() ? undefined : state().activeStyle}
      focusVisibleStyle={state().focusVisibleStyle}
      disabledStyle={props.disabled ? state().disabledStyle : undefined}
      style={[
        {
          borderCurve: cornerCurve(),
          ...state().style,
          ...pressMotion(),
          ...(buttonMetrics().borderRadius !== undefined ? { borderRadius: buttonMetrics().borderRadius } : {}),
        },
        props.style ?? null,
      ]}
    >
      <ForegroundTokenContext.Provider value={fgToken}>
        <If when={props.icon}>
          <View class={part("icon")} style={pending.active() ? { opacity: 0 } : undefined}>
            {props.icon}
          </View>
        </If>
        <Text
          class={part("label")}
          style={{
            userSelect: "none",
            fontWeight: fontWeightFor("label"),
            opacity: pending.active() ? 0 : 1,
          }}
        >
          {props.label}
        </Text>
        <If when={pending.active()}>
          <View class={part("spinnerOverlay")}>
            <Spinner size={iconSize("sm")} accessibilityLabel={props.label} />
          </View>
        </If>
      </ForegroundTokenContext.Provider>
    </BaseButton>
  );
}

export type IconButtonProps = {
  /** Icon element to display centered inside the button. */
  icon: JSX.Element;
  /** Required accessible name since icon-only buttons have no visible text label. */
  accessibilityLabel: string;
  /** Runs once per press. Supports returning a Promise for automatic pending state. */
  onPress?: () => unknown;
  /** Visual variant: `"ghost"` (default), `"secondary"`, `"outline"`, `"primary"`, or `"destructive"`. */
  variant?: ButtonVariant;
  expanded?: boolean;
  disabled?: boolean;
  busy?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function IconButton(props: IconButtonProps) {
  const variant = () => props.variant ?? "ghost";
  const pending = createPendingPress(
    () => props.onPress,
    () => Boolean(props.busy),
  );
  const options = () => ({
    variant: variant(),
    expanded: Boolean(props.expanded),
    iconOnly: true,
    disabled: Boolean(props.disabled),
    busy: pending.active(),
  });
  const part = (name: ButtonPart) => look(buttonLook, name, options());
  const side = () => iconButtonSize();
  const state = () => controlStateStyles(`button-${variant()}` as ControlInteractionKind);
  const fgToken = () => FOREGROUND_TOKEN[variant()];

  return (
    <BaseButton
      {...pending.pressProps()}
      disabled={props.disabled || pending.active()}
      busy={pending.active()}
      expanded={props.expanded}
      accessibilityLabel={props.accessibilityLabel}
      hitSlop={hitSlopFor()}
      testID={props.testID}
      class={cx(part("container"), props.class)}
      hoverStyle={pending.active() ? undefined : state().hoverStyle}
      activeStyle={pending.active() ? undefined : state().activeStyle}
      focusVisibleStyle={state().focusVisibleStyle}
      disabledStyle={props.disabled ? state().disabledStyle : undefined}
      style={[
        {
          borderCurve: cornerCurve(),
          width: side(),
          height: side(),
          ...state().style,
          ...pressMotion(),
        },
        props.style ?? null,
      ]}
    >
      <ForegroundTokenContext.Provider value={fgToken}>
        <If when={pending.active()} else={<View class={part("icon")}>{props.icon}</View>}>
          <Spinner size={iconSize("sm")} />
        </If>
      </ForegroundTokenContext.Provider>
    </BaseButton>
  );
}
