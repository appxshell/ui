// ShortcutInput: nsh/base ShortcutInput styled as a theme-calibrated field recorder with
// FieldContext inheritance, default/soft looks, and selection haptic feedback on capture.

import { cleanup, computed, signal, type StyleProp, type ViewRef, type ViewStyle } from "nsh";
import { ShortcutInput as BaseShortcutInput, type ShortcutInputProps as BaseShortcutInputProps } from "nsh/base";

import {
  controlStateStyles,
  cornerCurve,
  cx,
  FieldContext,
  fieldFocusWithinStyle,
  fieldRestRingStyle,
  haptic,
  look,
  setRef,
  surfaceMotion,
  uiString,
} from "../core";
import { shortcutInputLook, type ShortcutInputPart, type ShortcutInputVariant } from "./look";

export type ShortcutInputProps = {
  /** Controlled keystroke in `nsh/keymap` notation (e.g. `"ctrl+shift+t"`, or `""` for none). */
  value?: string | null;
  /** Initial keystroke when uncontrolled. */
  defaultValue?: string | null;
  /** Runs when the user records a new shortcut or clears it with Backspace (`""`). */
  onChange?: (event: { value: string }) => void;
  /** Copy shown when no shortcut is set (defaults to the localised "Press shortcut…"). */
  placeholder?: string;
  /** Visual look: `"default"` (theme field edge) or `"soft"` (muted fill, borderless). */
  variant?: ShortcutInputVariant;
  /** Marks the shortcut as failing validation (e.g. conflicting binding); inherits from `FieldContext`. */
  invalid?: boolean;
  /** Prevents focus and recording; inherits from `FieldContext`. */
  disabled?: boolean;
  /** The focusable shortcut field: its callback or signal. */
  ref?: BaseShortcutInputProps["ref"];
  /** Accessible name describing the command the shortcut triggers. */
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function ShortcutInput(props: ShortcutInputProps) {
  const field = FieldContext();
  const variant = () => props.variant ?? "default";
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const invalid = () => Boolean(props.invalid || field?.invalid());
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined;
  const accessibleLabel = () => props.accessibilityLabel ?? field?.label();
  const inputRef = signal<ViewRef | null>(null);
  if (field) cleanup(field.register({ element: inputRef }));
  const part = (name: ShortcutInputPart) => look(shortcutInputLook, name, { variant: variant(), invalid: invalid() });
  const fieldState = computed(() =>
    variant() === "soft"
      ? controlStateStyles("text-field-soft", { invalid: invalid() })
      : controlStateStyles("text-field", { invalid: invalid() }),
  );

  return (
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
      class={cx(part("input"), props.class)}
      hoverStyle={fieldState().hoverStyle}
      focusStyle={fieldFocusWithinStyle(invalid())}
      style={[
        {
          borderCurve: cornerCurve(),
          ...fieldState().style,
          ...fieldRestRingStyle(invalid()),
          ...surfaceMotion(),
        },
        props.style ?? null,
      ]}
      onChange={(event) => {
        haptic("selection");
        props.onChange?.({ value: event.value });
      }}
    />
  );
}
