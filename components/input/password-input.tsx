// PasswordInput: Input with its text hidden, and a button that shows and hides it.

import { type InputRef, signal } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  bindPress,
  fieldButtonMetrics,
  FieldContext,
  focusRingStyle,
  hitSlopFor,
  iconSize,
  look,
  uiString,
} from "../core";
import { Icon } from "../icon";
import { Input, type InputProps } from "./input";
import { inputLook } from "./look";

/** Input's own, less what a password does not have; `trailing` is the button's place. */
export type PasswordInputProps = Omit<InputProps, "masked" | "clearable" | "trailing">;

export function PasswordInput(props: PasswordInputProps) {
  const field = FieldContext();
  const inputRef = signal<InputRef | undefined>(undefined);
  const shown = signal(false);
  const disabled = () => Boolean(props.disabled || field?.disabled());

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
          accessibilityLabel={uiString(shown() ? "hidePassword" : "showPassword")}
          testID={props.testID === undefined ? undefined : props.testID + "-reveal"}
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
          <Icon name={shown() ? "eye-off" : "eye"} size={iconSize("sm")} tone="muted" />
        </BaseButton>
      }
    />
  );
}
