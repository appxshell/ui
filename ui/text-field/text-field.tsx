// TextField: nsh/base Input inside a container, with optional leading and trailing content. Typing,
// selection, autofill and IME composition are the platform's own.

import { type JSX, View } from "nsh";
import { Input, type InputProps } from "nsh/base";

import { cx, look } from "../core";
import { textFieldLook, type TextFieldPart, type TextFieldSize } from "./look";

export type TextFieldProps = {
  /** The text, controlled by the app; update it in `onValueChange`. */
  value?: string;
  /** The first text of an uncontrolled field. */
  defaultValue?: string;
  /** The text changed. */
  onValueChange?: (value: string) => void;
  /** Return was pressed, outside IME composition. */
  onSubmit?: (value: string) => void;
  placeholder?: string;
  /** Control height: `sm`, `md` (default) or `lg`. */
  size?: TextFieldSize;
  /** Several lines; the field grows with its text. */
  multiline?: boolean;
  /** Hides the text, for passwords. */
  masked?: boolean;
  disabled?: boolean;
  /** The text can be selected and copied but not changed. */
  readOnly?: boolean;
  /** The value fails the app's checks: drawn and reported as invalid. */
  invalid?: boolean;
  /** Content before the input, such as an icon or a unit. */
  leading?: JSX.Element;
  /** Content after the input, such as a unit or a clear button. */
  trailing?: JSX.Element;
  keyboardType?: InputProps["keyboardType"];
  returnKeyType?: InputProps["returnKeyType"];
  autoCapitalize?: InputProps["autoCapitalize"];
  autoCorrect?: InputProps["autoCorrect"];
  autoComplete?: InputProps["autoComplete"];
  /** The field's name for screen readers, until Field gives it a label. */
  accessibilityLabel?: string;
  /** Names the input; the container takes `<testID>-container`. */
  testID?: string;
};

export function TextField(props: TextFieldProps) {
  const options = () => ({
    size: props.size ?? "md",
    multiline: props.multiline ?? false,
    invalid: props.invalid ?? false,
    readOnly: props.readOnly ?? false,
  });
  const part = (name: TextFieldPart) => look(textFieldLook, name, options());
  return (
    <View
      disabled={props.disabled}
      testID={props.testID === undefined ? undefined : props.testID + "-container"}
      class={part("container")}
    >
      <If when={props.leading}>
        <View class={part("leading")}>{props.leading}</View>
      </If>
      <Input
        value={props.value}
        defaultValue={props.defaultValue}
        onChange={(event) => props.onValueChange?.(event.value)}
        onSubmit={(event) => props.onSubmit?.(event.text)}
        placeholder={props.placeholder}
        multiline={props.multiline}
        masked={props.masked}
        readonly={props.readOnly}
        disabled={props.disabled}
        keyboardType={props.keyboardType}
        returnKeyType={props.returnKeyType}
        autoCapitalize={props.autoCapitalize}
        autoCorrect={props.autoCorrect}
        autoComplete={props.autoComplete}
        accessibilityLabel={props.accessibilityLabel}
        accessibilityState={{ invalid: props.invalid, disabled: props.disabled }}
        testID={props.testID}
        class={cx(part("input"), part("placeholder"))}
      />
      <If when={props.trailing}>
        <View class={part("trailing")}>{props.trailing}</View>
      </If>
    </View>
  );
}
