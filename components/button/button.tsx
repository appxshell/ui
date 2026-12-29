// Button & IconButton: nsh/base Button with automatic Promise pending tracking, in-place busy spinner,
// per-style elevation sheen, expanded state, and square/round icon buttons.

import { computed, type JSX, split, type StyleProp, Text, View, type ViewStyle } from "nsh";
import { Button as BaseButton, type ButtonProps as BaseButtonProps } from "nsh/base";

import {
  buttonRadius,
  controlStateStyles,
  cornerCurve,
  createPendingPress,
  cx,
  fontWeightFor,
  ForegroundTokenContext,
  type Glass,
  glassSurface,
  hitSlopFor,
  iconButtonSize,
  iconSize,
  look,
  pressMotion,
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
  /** Draws the button as glass, tinted with the color of its `variant`. */
  glass?: Glass;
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
  "glass",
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

/** The fill a variant gives its glass; the quiet ones leave it clear. */
const GLASS_TINT: Partial<Record<ButtonVariant, string>> = {
  primary: "primary",
  destructive: "destructive",
};

/** The label color of a button, for the icon in it. On glass a ghost label is as dark as any other. */
const foregroundToken = (variant: ButtonVariant, glass: Glass | undefined) =>
  FOREGROUND_TOKEN[variant === "ghost" && glassSurface(glass) ? "secondary" : variant];

const stateStyles = (variant: ButtonVariant, props: { expanded?: boolean; glass?: Glass }) => {
  const own = controlStateStyles(`button-${variant}`, { held: Boolean(props.expanded) });
  const glass = glassSurface(props.glass, { tint: GLASS_TINT[variant], interactive: true });
  return { ...own, glass: glass !== null, swells: false, ...glass };
};

function ButtonBody(p: { props: ButtonProps; variant: () => ButtonVariant }) {
  const icon = computed(() => p.props.icon);
  const pending = createPendingPress(
    () => p.props.onPress,
    () => Boolean(p.props.busy),
  );
  const options = () => ({
    variant: p.variant(),
    expanded: Boolean(p.props.expanded),
    hasIcon: Boolean(icon()),
    disabled: Boolean(p.props.disabled),
    busy: pending.active(),
    glass: state().glass,
    swells: state().swells,
  });
  const part = (name: ButtonPart) => look(buttonLook, name, options());
  const state = computed(() => stateStyles(p.variant(), p.props));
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
      hoverStyle={pending.active() ? undefined : state().hoverStyle}
      activeStyle={pending.active() ? undefined : state().activeStyle}
      focusVisibleStyle={state().focusVisibleStyle}
      disabledStyle={p.props.disabled ? state().disabledStyle : undefined}
      style={[
        {
          borderCurve: cornerCurve(buttonRadius()),
          ...state().style,
          ...pressMotion(),
        },
        p.props.style ?? null,
      ]}
    >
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
  const fgToken = () => foregroundToken(variant(), props.glass);
  return (
    <ForegroundTokenContext.Provider value={fgToken}>
      <ButtonBody props={props} variant={variant} />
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
  /** Draws the button as glass, tinted with the color of its `variant`. */
  glass?: Glass;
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
  "glass",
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
  const options = () => ({
    variant: variant(),
    expanded: Boolean(props.expanded),
    iconOnly: true,
    disabled: Boolean(props.disabled),
    busy: pending.active(),
    glass: state().glass,
    swells: state().swells,
  });
  const part = (name: ButtonPart) => look(buttonLook, name, options());
  const side = () => iconButtonSize();
  const state = computed(() => stateStyles(variant(), props));
  const fgToken = () => foregroundToken(variant(), props.glass);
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
      hoverStyle={pending.active() ? undefined : state().hoverStyle}
      activeStyle={pending.active() ? undefined : state().activeStyle}
      focusVisibleStyle={state().focusVisibleStyle}
      disabledStyle={props.disabled ? state().disabledStyle : undefined}
      style={[
        {
          borderCurve: cornerCurve(buttonRadius()),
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
