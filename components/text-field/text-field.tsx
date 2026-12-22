// TextField: nsh/base Input inside a well container with FieldContext inheritance, damped reject shake,
// optional clear button, auto-growing multiline support, and leading/trailing slots.

import { type InputRef, type JSX, signal, type StyleProp, untracked, View, type ViewRef, type ViewStyle } from "nsh";
import { Button as BaseButton, Input, type InputProps } from "nsh/base";

import {
  bindPress,
  controlStateStyles,
  cornerCurve,
  createRejectShake,
  cx,
  FieldContext,
  fieldFocusWithinStyle,
  fieldInputColors,
  fieldRestRingStyle,
  iconSize,
  inputHostProps,
  look,
  surfaceMotion,
  textFieldMetrics,
} from "../core";
import { Icon } from "../icon";
import { textFieldLook, type TextFieldPart, type TextFieldVariant } from "./look";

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
  /** Visual look: `default` (theme edge), `soft` (muted fill, borderless), or `ghost` (transparent inline). */
  variant?: TextFieldVariant;
  /** Several lines; the field grows with its text. */
  multiline?: boolean;
  /** Auto-grow height with content when `multiline` is true (boolean = up to 5 lines, or explicit max lines). */
  grow?: boolean | number;
  /** Shows a clear button when the field holds text and is editable. */
  clearable?: boolean;
  /** Increment to play a horizontal reject shake on failed submission. */
  reject?: number;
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
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  class?: string;
  style?: StyleProp<ViewStyle>;
  /** Names the input; the container takes `<testID>-container`. */
  testID?: string;
};

export function TextField(props: TextFieldProps) {
  const field = FieldContext();
  const variant = () => props.variant ?? "default";
  const invalid = () => Boolean(props.invalid || field?.invalid());
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined;
  const contentHeight = signal(0);
  const innerValue = signal(untracked(() => props.defaultValue ?? ""));
  const isControlled = () => props.value !== undefined;
  const textValue = () => (isControlled() ? (props.value ?? "") : innerValue());
  let inputRef: InputRef | null = null;
  const shakeStyle = createRejectShake(() => props.reject);

  const options = () => ({
    variant: variant(),
    multiline: props.multiline ?? false,
    invalid: invalid(),
    readOnly: props.readOnly ?? false,
  });
  const part = (name: TextFieldPart) => look(textFieldLook, name, options());
  const showClear = () => Boolean(props.clearable && !disabled() && !props.readOnly && textValue().length > 0);
  const grownHeight = () => {
    if (!props.multiline || !props.grow || contentHeight() <= 0) return undefined;
    const maxLines = typeof props.grow === "number" ? props.grow : 5;
    const lineH = textFieldMetrics().fontSize + 12;
    return Math.min(contentHeight() + 12, maxLines * lineH);
  };

  const fieldState = () =>
    variant() === "soft"
      ? controlStateStyles("text-field-soft", { invalid: invalid(), readOnly: props.readOnly })
      : variant() === "default"
        ? controlStateStyles("text-field", { invalid: invalid(), readOnly: props.readOnly })
        : {};

  return (
    <View
      disabled={disabled()}
      testID={props.testID === undefined ? undefined : props.testID + "-container"}
      class={cx(part("container"), props.class)}
      focusWithinStyle={fieldFocusWithinStyle(invalid(), Boolean(props.readOnly))}
      style={[
        {
          borderCurve: cornerCurve(),
          ...fieldState().style,
          ...fieldRestRingStyle(invalid(), Boolean(props.readOnly)),
          ...surfaceMotion(),
          ...(grownHeight() !== undefined ? { height: grownHeight() } : {}),
        },
        shakeStyle() ?? null,
        props.style ?? null,
      ]}
    >
      <If when={props.leading}>
        <View class={part("leading")}>{props.leading}</View>
      </If>
      <Input
        ref={(el) => {
          inputRef = el;
        }}
        {...inputHostProps()}
        value={isControlled() ? props.value : props.clearable ? innerValue() : undefined}
        defaultValue={props.defaultValue}
        onChange={(event) => {
          if (!isControlled()) innerValue.set(event.value);
          props.onValueChange?.(event.value);
        }}
        onSubmit={(event) => props.onSubmit?.(event.text)}
        onContentSizeChange={(event) => {
          if (props.grow && props.multiline) contentHeight.set(event.size.height);
        }}
        placeholder={props.placeholder}
        multiline={props.multiline}
        masked={props.masked}
        readonly={props.readOnly}
        disabled={disabled()}
        keyboardType={props.keyboardType}
        returnKeyType={props.returnKeyType}
        autoCapitalize={props.autoCapitalize}
        autoCorrect={props.autoCorrect}
        autoComplete={props.autoComplete}
        accessibilityLabel={props.accessibilityLabel}
        accessibilityDescribedBy={describedBy()}
        accessibilityState={{ invalid: invalid(), disabled: disabled() }}
        testID={props.testID}
        class={cx(part("input"), part("placeholder"))}
        style={fieldInputColors()}
      />
      <If when={showClear()}>
        <BaseButton
          accessibilityLabel="Clear"
          {...bindPress(() => {
            inputRef?.commitComposition();
            if (!isControlled()) innerValue.set("");
            props.onValueChange?.("");
          })}
          class={part("trailing")}
          style={{ opacity: 0.75 }}
        >
          <Icon name="x" size={iconSize("sm")} tone="muted" />
        </BaseButton>
      </If>
      <If when={props.trailing}>
        <View class={part("trailing")}>{props.trailing}</View>
      </If>
    </View>
  );
}
