// ShortcutInput: nsh/base ShortcutInput styled as a theme-calibrated field recorder with
// FieldContext inheritance and selection haptic feedback on capture.

import { cleanup, computed, signal, type StyleProp, View, type ViewRef, type ViewStyle } from "nsh";
import { ShortcutInput as BaseShortcutInput, type ShortcutInputProps as BaseShortcutInputProps } from "nsh/base";

import {
  cornerCurve,
  cx,
  FieldContext,
  fieldFocusWithinStyle,
  fieldRadius,
  fieldRestRingStyle,
  fieldStateStyles,
  type Glass,
  haptic,
  look,
  setRef,
  surfaceMotion,
  uiString,
} from "../core";
import { shortcutInputLook, type ShortcutInputPart } from "./look";

export type ShortcutInputProps = {
  /** Controlled keystroke in `nsh/keymap` notation (e.g. `"ctrl+shift+t"`, or `""` for none). */
  value?: string | null;
  /** Initial keystroke when uncontrolled. */
  defaultValue?: string | null;
  /** Runs when the user records a new shortcut or clears it with Backspace (`""`). */
  onChange?: (event: { value: string }) => void;
  /** Copy shown when no shortcut is set (defaults to the localised "Press shortcut…"). */
  placeholder?: string;
  /** Marks the shortcut as failing validation (e.g. conflicting binding); inherits from `FieldContext`. */
  invalid?: boolean;
  /** Prevents focus and recording; inherits from `FieldContext`. */
  disabled?: boolean;
  /** The focusable shortcut field: its callback or signal. */
  ref?: BaseShortcutInputProps["ref"];
  /** Accessible name describing the command the shortcut triggers. */
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  /** Draws the field as glass. An error keeps its red edge. */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  /** Names the recorder; the container takes `<testID>-container`. */
  testID?: string;
};

export function ShortcutInput(props: ShortcutInputProps) {
  const field = FieldContext();
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const invalid = () => Boolean(props.invalid || field?.invalid());
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined;
  const accessibleLabel = () => props.accessibilityLabel ?? field?.label();
  const inputRef = signal<ViewRef | null>(null);
  if (field) cleanup(field.register({ element: inputRef }));
  const part = (name: ShortcutInputPart) =>
    look(shortcutInputLook, name, {
      invalid: invalid(),
    });
  const fieldState = computed(() => fieldStateStyles("text-field", { glass: props.glass, invalid: invalid() }));

  return (
    <View
      disabled={disabled()}
      testID={props.testID === undefined ? undefined : props.testID + "-container"}
      class={cx(part("container"), props.class)}
      hoverStyle={fieldState().hoverStyle}
      focusWithinStyle={fieldFocusWithinStyle(invalid())}
      style={[
        {
          borderCurve: cornerCurve(fieldRadius()),
          ...fieldState().style,
          ...fieldRestRingStyle(invalid()),
          ...surfaceMotion(),
        },
        props.style ?? null,
      ]}
    >
      <BaseShortcutInput
        ref={(node) => {
          inputRef.set(node);
          setRef(props.ref, node);
        }}
        value={props.value}
        defaultValue={props.defaultValue}
        placeholder={props.placeholder ?? uiString("pressShortcut")}
        disabled={disabled()}
        accessibilityLabel={accessibleLabel()}
        accessibilityDescribedBy={describedBy()}
        accessibilityState={{ invalid: invalid(), disabled: disabled() }}
        testID={props.testID}
        class={part("input")}
        onChange={(event) => {
          haptic("selection");
          props.onChange?.({ value: event.value });
        }}
      />
    </View>
  );
}
