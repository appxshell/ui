// Button: nsh/base Button with a container, a label and an optional icon. It performs its action once
// per press and holds no on/off state.

import { type JSX, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { hitSlopFor, look, motion } from "../core";
import { buttonLook, type ButtonPart, type ButtonSize, type ButtonVariant } from "./look";

export type ButtonProps = {
  /** What the button does, in a few words. Also its name for screen readers. */
  label: string;
  /** Runs once per press: a tap, a click, or Return or Space while it has the keyboard focus. */
  onPress?: () => void;
  /** `primary` for a view's one main action, `secondary` (default), `plain`, or `destructive`. */
  variant?: ButtonVariant;
  /** Control height: `sm`, `md` (default) or `lg`. */
  size?: ButtonSize;
  /** An icon before the label. */
  icon?: JSX.Element;
  disabled?: boolean;
  /** Its action is running: announced busy, and presses are refused until it ends. */
  busy?: boolean;
  /** What screen readers say when the label is not enough. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
};

export function Button(props: ButtonProps) {
  const options = () => ({ variant: props.variant ?? "secondary", size: props.size ?? "md" });
  const part = (name: ButtonPart) => look(buttonLook, name, options());
  return (
    <BaseButton
      onPress={props.onPress}
      disabled={props.disabled || props.busy}
      busy={props.busy}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityHint={props.accessibilityHint}
      hitSlop={hitSlopFor(props.size ?? "md")}
      testID={props.testID}
      class={part("container")}
      style={motion("instant", "press")}
    >
      <If when={props.icon}>
        <View class={part("icon")}>{props.icon}</View>
      </If>
      <Text class={part("label")}>{props.label}</Text>
    </BaseButton>
  );
}
