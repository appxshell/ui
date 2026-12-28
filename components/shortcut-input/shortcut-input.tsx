// ShortcutInput: nsh/base ShortcutInput styled as a theme-calibrated field recorder with
// FieldContext inheritance and selection haptic feedback on capture.

import { cleanup, computed, signal, type StyleProp, View, type ViewRef, type ViewStyle } from "nsh";
import { ShortcutInput as BaseShortcutInput, type ShortcutInputProps as BaseShortcutInputProps } from "nsh/base";

import {
  controlStateStyles,
  cornerCurve,
  createControlMaterial,
  currentControls,
  cx,
  FieldContext,
  fieldFill,
  fieldFocusWithinStyle,
  fieldHovers,
  fieldRadius,
  fieldRestRingStyle,
  haptic,
  look,
  MaterialFace,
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
  /** How much of what lies behind the control is covered, `0..1` (default: what its color needs to be read). */
  cover?: number;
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
  const material = createControlMaterial(() => ({
    cover: props.cover,
    tone: "field",
    invalid: invalid(),
    cornerRadius: fieldRadius(),
    interactive: !disabled(),
  }));
  const glass = () => material.render();
  const part = (name: ShortcutInputPart) =>
    look(shortcutInputLook, name, {
      invalid: invalid(),
      glass: Boolean(glass()),
    });
  const fieldState = computed(() =>
    material.ownFill({
      fill: fieldFill(currentControls()),
      interactive: fieldHovers(currentControls()),
      state: controlStateStyles("text-field", { invalid: invalid() }),
    }),
  );

  return (
    <View
      disabled={disabled()}
      testID={props.testID === undefined ? undefined : props.testID + "-container"}
      class={cx(part("container"), props.class)}
      {...(glass()?.hostProps ?? {})}
      hoverStyle={(glass() ?? fieldState()).hoverStyle}
      focusWithinStyle={fieldFocusWithinStyle(invalid())}
      style={[
        {
          borderCurve: cornerCurve(fieldRadius()),
          ...(glass() ?? fieldState()).style,
          ...fieldRestRingStyle(invalid()),
          ...surfaceMotion(),
        },
        props.style ?? null,
      ]}
    >
      <MaterialFace material={material} radius={() => fieldRadius()} class={part("face")} pressable>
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
      </MaterialFace>
    </View>
  );
}
