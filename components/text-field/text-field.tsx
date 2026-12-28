// TextField: nsh/base Input inside a well container with FieldContext inheritance, damped reject shake,
// optional clear button, auto-growing multiline support, and leading/trailing slots.

import {
  cleanup,
  computed,
  fontScale,
  type InputRef,
  type JSX,
  signal,
  type StyleProp,
  untracked,
  View,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Button as BaseButton, Input, type InputProps } from "nsh/base";

import {
  bindPress,
  controlStateStyles,
  cornerCurve,
  createControlMaterial,
  createRejectShake,
  currentControls,
  cx,
  FieldContext,
  fieldFill,
  fieldFocusWithinStyle,
  fieldHovers,
  fieldInputColors,
  fieldRadius,
  fieldRestRingStyle,
  hitSlopFor,
  iconSize,
  inputHostProps,
  look,
  MaterialFace,
  surfaceMotion,
  textFieldMetrics,
  uiString,
} from "../core";
import { Icon } from "../icon";
import { textFieldLook, type TextFieldPart } from "./look";

export type TextFieldProps = {
  /** The text, controlled by the app; update it in `onChange`. */
  value?: string;
  /** The first text of an uncontrolled field. */
  defaultValue?: string;
  /** The text changed. */
  onChange?: (event: { value: string }) => void;
  /** Return was pressed, outside IME composition. */
  onSubmit?: (event: { value: string }) => void;
  placeholder?: string;
  /** How much of what lies behind the control is covered, `0..1` (default: what its color needs to be read). */
  cover?: number;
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
  /** Receives the underlying `InputRef` for focus chaining (`nextRef?.focus()`) or imperative actions. */
  inputRef?: (el: InputRef) => void;
  /** Maximum character count (Unicode code points). */
  maxLength?: number;
  /** Return key behavior: `"submit"`, `"blurAndSubmit"`, or `"newline"`. */
  submitBehavior?: InputProps["submitBehavior"];
  /** Focus the input automatically when it mounts. */
  autoFocus?: boolean;
  /** Select all text when focus arrives. */
  selectTextOnFocus?: boolean;
  /** Controls whether pasted text is inserted natively (`"insert"`) or only reported via `onPaste` (`"report"`). */
  pasteBehavior?: InputProps["pasteBehavior"];
  /** Maximum pasted file size in bytes read into `onPaste` `files`; larger files appear in `tooLarge`. */
  pasteMaxSize?: number;
  /** Fires on paste (text, images as `File`, or local file `file:` URIs). */
  onPaste?: InputProps["onPaste"];
  /** Fires when IME composition starts, updates, or ends. */
  onCompositionChange?: InputProps["onCompositionChange"];
  keyboardType?: InputProps["keyboardType"];
  returnKeyType?: InputProps["returnKeyType"];
  autoCapitalize?: InputProps["autoCapitalize"];
  /** Spell auto-correction (defaults on in NSH 0.11+ including Windows; pass `false` for code, IDs, and usernames). */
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
  const invalid = () => Boolean(props.invalid || field?.invalid());
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined;
  const contentHeight = signal(0);
  const innerValue = signal(untracked(() => props.defaultValue ?? ""));
  const isControlled = () => props.value !== undefined;
  const textValue = () => (isControlled() ? (props.value ?? "") : innerValue());
  const inputRef = signal<InputRef | undefined>(undefined);
  if (field) cleanup(field.register({ element: inputRef }));
  const accessibleLabel = () => props.accessibilityLabel ?? field?.label();
  const shakeStyle = createRejectShake(() => props.reject);

  const radius = () => fieldRadius(props.multiline);
  const material = createControlMaterial(() => ({
    cover: props.cover,
    bare: Boolean(props.readOnly),
    tone: "field",
    invalid: invalid(),
    cornerRadius: radius(),
    interactive: !disabled(),
  }));
  const glass = () => material.render();
  const options = () => ({
    glass: Boolean(glass()),
    shader: glass()?.path === "shader",
    multiline: props.multiline ?? false,
    invalid: invalid(),
    readOnly: props.readOnly ?? false,
  });
  const part = (name: TextFieldPart) => look(textFieldLook, name, options());
  const showClear = () => Boolean(props.clearable && !disabled() && !props.readOnly && textValue().length > 0);
  const grownHeight = () => {
    if (!props.multiline || !props.grow || contentHeight() <= 0) return undefined;
    const maxLines = typeof props.grow === "number" ? props.grow : 5;
    const lineH = textFieldMetrics().fontSize * fontScale() + 12;
    return Math.min(contentHeight() + 12, maxLines * lineH);
  };

  const fieldState = computed(() =>
    material.ownFill({
      fill: props.readOnly ? "muted" : fieldFill(currentControls()),
      interactive: !props.readOnly && fieldHovers(currentControls()),
      state: controlStateStyles("text-field", { invalid: invalid(), readOnly: props.readOnly }),
    }),
  );

  return (
    <View
      disabled={disabled()}
      testID={props.testID === undefined ? undefined : props.testID + "-container"}
      class={cx(part("container"), props.class)}
      {...(glass()?.hostProps ?? {})}
      hoverStyle={(glass() ?? fieldState()).hoverStyle}
      focusWithinStyle={fieldFocusWithinStyle(invalid(), Boolean(props.readOnly))}
      style={[
        {
          borderCurve: cornerCurve(radius()),
          ...(glass() ?? fieldState()).style,
          ...fieldRestRingStyle(invalid(), Boolean(props.readOnly)),
          ...surfaceMotion(),
          ...(grownHeight() !== undefined ? { height: grownHeight() } : {}),
        },
        shakeStyle() ?? null,
        props.style ?? null,
      ]}
    >
      <MaterialFace material={material} radius={radius} class={part("face")} pressable>
        <If when={props.leading}>{(el) => <View class={part("leading")}>{el()}</View>}</If>
        <Input
          ref={(el) => {
            inputRef.set(el);
            props.inputRef?.(el);
          }}
          {...inputHostProps()}
          value={isControlled() ? props.value : props.clearable ? innerValue() : undefined}
          defaultValue={props.defaultValue}
          onChange={(event) => {
            if (!isControlled()) innerValue.set(event.value);
            props.onChange?.({ value: event.value });
          }}
          onSubmit={(event) => props.onSubmit?.({ value: event.text })}
          onPaste={props.onPaste}
          onCompositionChange={props.onCompositionChange}
          onContentSizeChange={(event) => {
            if (props.grow && props.multiline) contentHeight.set(event.size.height);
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
            accessibilityLabel={uiString("clear")}
            hitSlop={hitSlopFor()}
            {...bindPress(() => {
              if (!isControlled()) innerValue.set("");
              props.onChange?.({ value: "" });
              inputRef()?.commitComposition();
            })}
            class={part("trailing")}
            style={{ opacity: 0.75 }}
          >
            <Icon name="x" size={iconSize("sm")} tone="muted" />
          </BaseButton>
        </If>
        <If when={props.trailing}>{(el) => <View class={part("trailing")}>{el()}</View>}</If>
      </MaterialFace>
    </View>
  );
}
