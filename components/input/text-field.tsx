// What Input and Textarea share: the nsh/base Input in a well, with what it takes from its Field, the reject shake and the
// states. Not exported: each of the two offers only what it has.

import {
  computed,
  type InputRef,
  type JSX,
  signal,
  type StyleProp,
  untracked,
  View,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Button as BaseButton, Input as BaseInput, type InputProps as BaseInputProps } from "nsh/base";
import { t } from "nsh/i18n";

import {
  bindPress,
  cornerCurve,
  createRejectShake,
  cx,
  fieldButtonMetrics,
  fieldControl,
  fieldFocusWithinStyle,
  fieldInputColors,
  fieldRadius,
  fieldRestRingStyle,
  fieldStateStyles,
  focusRingStyle,
  type Glass,
  hitSlopFor,
  iconSize,
  inputHostProps,
  look,
  surfaceMotion,
  textareaMetrics,
} from "../core";
import { Icon } from "../icon";
import { inputLook, type InputPart } from "./look";

/** The props that Input and Textarea have in common. */
export type TextFieldProps = {
  /** The text, controlled by the app; update it in `onChange`. */
  value?: string;
  /** The first text of an uncontrolled field. */
  defaultValue?: string;
  /** The text changed. */
  onChange?: (event: { value: string }) => void;
  /** Return was pressed, outside IME composition. */
  onSubmit?: (event: { value: string }) => void;
  /** The field took the focus. */
  onFocus?: () => void;
  /** The field lost the focus: the time to check what was typed. */
  onBlur?: () => void;
  /** The selection moved: its ends in UTF-16 units, equal for a caret. `inputRef`'s `setSelection` moves it. */
  onSelectionChange?: BaseInputProps["onSelectionChange"];
  /**
   * The caret moved: where it is in the input, and in the window (`pageBounds`) for an `Overlay` such as a mention
   * list.
   */
  onCaretMove?: BaseInputProps["onCaretMove"];
  placeholder?: string;
  /** Increment to play a horizontal reject shake on failed submission. */
  reject?: number;
  disabled?: boolean;
  /** The text can be selected and copied but not changed. */
  readOnly?: boolean;
  /** The value fails the app's checks: drawn and reported as invalid. */
  invalid?: boolean;
  /** Receives the underlying `InputRef` for focus chaining (`nextRef?.focus()`) or imperative actions. */
  inputRef?: (el: InputRef) => void;
  /** Maximum character count (Unicode code points). */
  maxLength?: number;
  /** Return key behavior: `"submit"`, `"blurAndSubmit"`, or `"newline"`. */
  submitBehavior?: BaseInputProps["submitBehavior"];
  /** Focus the input automatically when it mounts. */
  autoFocus?: boolean;
  /** Select all text when focus arrives. */
  selectTextOnFocus?: boolean;
  /** Controls whether pasted text is inserted natively (`"insert"`) or only reported via `onPaste` (`"report"`). */
  pasteBehavior?: BaseInputProps["pasteBehavior"];
  /** Maximum pasted file size in bytes read into `onPaste` `files`; larger files appear in `tooLarge`. */
  pasteMaxSize?: number;
  /** Fires on paste (text, images as `File`, or local file `file:` URIs). */
  onPaste?: BaseInputProps["onPaste"];
  /** Fires when IME composition starts, updates, or ends. */
  onCompositionChange?: BaseInputProps["onCompositionChange"];
  keyboardType?: BaseInputProps["keyboardType"];
  returnKeyType?: BaseInputProps["returnKeyType"];
  autoCapitalize?: BaseInputProps["autoCapitalize"];
  /** Spell auto-correction (on by default, including Windows; pass `false` for code, IDs, and usernames). */
  autoCorrect?: BaseInputProps["autoCorrect"];
  autoComplete?: BaseInputProps["autoComplete"];
  /** The `nativeID` of the `InputAccessoryView` (`nsh/mobile`) shown over the keyboard. iOS only. */
  inputAccessoryViewID?: string;
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  /** Draws the field as glass. An error keeps its red edge. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  /** Names the input; the container takes `<testID>-container`. */
  testID?: string;
};

/** Those of one line. */
export type SingleLineProps = {
  /** Shows a clear button when the field holds text and is editable. */
  clearable?: boolean;
  /** Hides the text, for passwords. */
  masked?: boolean;
  /** Content before the input, such as an icon or a unit. */
  leading?: JSX.Element;
  /** Content after the input, such as a unit or a clear button. */
  trailing?: JSX.Element;
};

/** Those of several lines. */
export type MultilineProps = {
  /** Rows it shows while its text is shorter (default 1). */
  minRows?: number;
  /** Rows it grows to with its text; then the text scrolls (default 5, or `minRows` where that is more). */
  maxRows?: number;
};

export function TextField(props: TextFieldProps & SingleLineProps & MultilineProps & { multiline?: boolean }) {
  const contentHeight = signal(0);
  const innerValue = signal(untracked(() => props.defaultValue ?? ""));
  const isControlled = () => props.value !== undefined;
  const textValue = () => (isControlled() ? (props.value ?? "") : innerValue());
  const inputRef = signal<InputRef | undefined>(undefined);
  const { disabled, invalid, describedBy, accessibleLabel } = fieldControl(props, { element: inputRef });
  const shakeStyle = createRejectShake(() => props.reject);

  const radius = () => fieldRadius(props.multiline);
  const options = () => ({
    multiline: props.multiline ?? false,
    invalid: invalid(),
    readOnly: props.readOnly ?? false,
  });
  const part = (name: InputPart) => look(inputLook, name, options());
  const showClear = () => Boolean(props.clearable && !disabled() && !props.readOnly && textValue().length > 0);
  /** Several lines: the padding, and the height that follows the text. */
  const rows = () => (props.multiline ? textareaMetrics(contentHeight(), props.minRows, props.maxRows) : undefined);

  const fieldState = computed(() =>
    fieldStateStyles("input", { glass: props.glass, invalid: invalid(), readOnly: props.readOnly }),
  );

  return (
    <View
      disabled={disabled()}
      testID={props.testID === undefined ? undefined : props.testID + "-container"}
      class={cx(part("container"), props.class)}
      hoverStyle={props.readOnly ? undefined : fieldState().hoverStyle}
      focusWithinStyle={fieldFocusWithinStyle(invalid(), Boolean(props.readOnly))}
      style={[
        {
          borderCurve: cornerCurve(radius()),
          ...fieldState().style,
          ...fieldRestRingStyle(invalid(), Boolean(props.readOnly)),
          ...surfaceMotion(),
          ...rows(),
        },
        shakeStyle() ?? null,
        props.style ?? null,
      ]}
    >
      <If when={props.leading}>{(el) => <View class={part("leading")}>{el()}</View>}</If>
      <BaseInput
        ref={(el) => {
          inputRef.set(el);
          props.inputRef?.(el);
        }}
        {...inputHostProps(props.inputAccessoryViewID)}
        value={isControlled() ? props.value : props.clearable ? innerValue() : undefined}
        defaultValue={props.defaultValue}
        onChange={(event) => {
          if (!isControlled()) innerValue.set(event.value);
          props.onChange?.({ value: event.value });
        }}
        onSubmit={(event) => props.onSubmit?.({ value: event.text })}
        onFocus={props.onFocus}
        onBlur={props.onBlur}
        onSelectionChange={props.onSelectionChange}
        onCaretMove={props.onCaretMove}
        onPaste={props.onPaste}
        onCompositionChange={props.onCompositionChange}
        onContentSizeChange={(event) => {
          if (props.multiline) contentHeight.set(event.size.height);
        }}
        placeholder={props.placeholder}
        multiline={props.multiline}
        masked={props.masked}
        readonly={props.readOnly}
        disabled={disabled()}
        maxLength={props.maxLength}
        submitBehavior={props.submitBehavior}
        autoFocus={props.autoFocus}
        selectTextOnFocus={props.selectTextOnFocus}
        pasteBehavior={props.pasteBehavior}
        pasteMaxSize={props.pasteMaxSize}
        keyboardType={props.keyboardType}
        returnKeyType={props.returnKeyType}
        autoCapitalize={props.autoCapitalize}
        autoCorrect={props.autoCorrect}
        autoComplete={props.autoComplete}
        accessibilityLabel={accessibleLabel()}
        accessibilityDescribedBy={describedBy()}
        accessibilityState={{ invalid: invalid(), disabled: disabled() }}
        testID={props.testID}
        class={cx(part("input"), part("placeholder"))}
        style={fieldInputColors()}
      />
      <If when={showClear()}>
        <BaseButton
          accessibilityLabel={t("xshell-ui.clear")}
          hitSlop={hitSlopFor()}
          {...bindPress(() => {
            if (!isControlled()) innerValue.set("");
            props.onChange?.({ value: "" });
            inputRef()?.commitComposition();
            inputRef()?.focus();
          })}
          class={part("button")}
          focusVisibleStyle={focusRingStyle()}
          style={fieldButtonMetrics()}
        >
          <Icon name="x" size={iconSize("sm")} tone="muted" />
        </BaseButton>
      </If>
      <If when={props.trailing}>{(el) => <View class={part("trailing")}>{el()}</View>}</If>
    </View>
  );
}
