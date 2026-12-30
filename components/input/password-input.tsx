// PasswordInput: Input with its text hidden, and a button that shows and hides it.

import { type InputRef, signal, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { t } from "nsh/i18n";

import {
  bindPress,
  effectiveMotionMode,
  fieldButtonMetrics,
  FieldContext,
  focusRingStyle,
  hitSlopFor,
  iconSize,
  look,
  motion,
} from "../core";
import { Icon, type IconName } from "../icon";
import { Input, type InputProps } from "./input";
import { inputLook } from "./look";

/** Input's own, less what a password does not have; `trailing` is the button's place. */
export type PasswordInputProps = Omit<InputProps, "masked" | "clearable" | "trailing">;

/** How small an eye is while the other one stands in its place. */
const SWAPPED_SCALE = 0.25;

/** One of the two eyes, in the same place as the other: it grows in as the other shrinks away. */
function Eye(props: { name: IconName; active: boolean; testID?: string }) {
  const full = () => effectiveMotionMode() === "full";
  return (
    <View
      testID={props.testID}
      style={{
        position: "absolute",
        opacity: props.active ? 1 : 0,
        transform: [{ scale: props.active || !full() ? 1 : SWAPPED_SCALE }],
        ...(full() ? motion("base", "standard", "opacity, transform") : { transitionProperty: "none" }),
      }}
    >
      <Icon name={props.name} size={iconSize("sm")} tone="muted" />
    </View>
  );
}

export function PasswordInput(props: PasswordInputProps) {
  const field = FieldContext();
  const inputRef = signal<InputRef | undefined>(undefined);
  const shown = signal(false);
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const part = (name: string) => (props.testID === undefined ? undefined : `${props.testID}-${name}`);

  return (
    <Input
      {...props}
      inputRef={(el) => {
        inputRef.set(el);
        props.inputRef?.(el);
      }}
      masked={!shown()}
      autoComplete={props.autoComplete ?? "current-password"}
      autoCapitalize={props.autoCapitalize ?? "none"}
      autoCorrect={props.autoCorrect ?? false}
      trailing={
        <BaseButton
          accessibilityLabel={t(shown() ? "xshell-ui.hidePassword" : "xshell-ui.showPassword")}
          testID={part("reveal")}
          disabled={disabled()}
          hitSlop={hitSlopFor()}
          class={look(inputLook, "button", { multiline: false, invalid: false, readOnly: false })}
          focusVisibleStyle={focusRingStyle()}
          style={fieldButtonMetrics()}
          {...bindPress(() => {
            shown.set(!shown());
            inputRef()?.focus();
          })}
        >
          <View style={{ width: iconSize("sm"), height: iconSize("sm") }}>
            <Eye name="eye" active={!shown()} testID={part("eye")} />
            <Eye name="eye-off" active={shown()} testID={part("eye-off")} />
          </View>
        </BaseButton>
      }
    />
  );
}
