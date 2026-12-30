// ShortcutInput: nsh/base ShortcutInput styled as a theme-calibrated field recorder with
// FieldContext inheritance and selection haptic feedback on capture.

import { computed, signal, type StyleProp, untracked, View, type ViewRef, type ViewStyle } from "nsh";
import { ShortcutInput as BaseShortcutInput, type ShortcutInputProps as BaseShortcutInputProps } from "nsh/base";
import { t } from "nsh/i18n";

import {
  cornerCurve,
  cx,
  fieldControl,
  fieldFocusWithinStyle,
  fieldRadius,
  fieldRestRingStyle,
  fieldStateStyles,
  type Glass,
  haptic,
  look,
  setRef,
  surfaceMotion,
} from "../core";
import { Kbd } from "../kbd";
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
  const inputRef = signal<ViewRef | null>(null);
  const { disabled, invalid, describedBy, accessibleLabel } = fieldControl(props, { element: inputRef });
  const innerValue = signal(untracked(() => props.defaultValue ?? ""));
  const keys = () => props.value ?? innerValue();
  const part = (name: ShortcutInputPart) =>
    look(shortcutInputLook, name, {
      invalid: invalid(),
    });
  const fieldState = computed(() => fieldStateStyles("input", { glass: props.glass, invalid: invalid() }));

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
        placeholder={props.placeholder ?? t("xshell-ui.pressShortcut")}
        disabled={disabled()}
        accessibilityLabel={accessibleLabel()}
        accessibilityDescribedBy={describedBy()}
        accessibilityState={{ invalid: invalid(), disabled: disabled() }}
        testID={props.testID}
        class={part("input")}
        onChange={(event) => {
          haptic("selection");
          innerValue.set(event.value);
          props.onChange?.({ value: event.value });
        }}
      />
      <If when={keys()}>
        {(shown) => (
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" class={part("caps")}>
            <Kbd keys={shown()} />
          </View>
        )}
      </If>
    </View>
  );
}
