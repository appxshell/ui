// DateTimeField: segmented time entry wrapping nsh/base TimeField with FieldContext inheritance,
// obeying `field-edge` and Pointer/Touch sizing, and delegating to native mobile pickers when active.

import { localeSettings, type StyleProp, View, type ViewRef, type ViewStyle } from "nsh";
import { TimeField as BaseTimeField, type TimeFieldProps as BaseTimeFieldProps } from "nsh/base";

import {
  controlStateStyles,
  cornerCurve,
  cx,
  FieldContext,
  fieldFocusWithinStyle,
  fieldRestRingStyle,
  iconSize,
  look,
  nativeControlsModule,
  primaryAccentColor,
  surfaceMotion,
  useNativeControl,
} from "../core";
import { Icon } from "../icon";
import { dateTimeFieldLook, type DateTimeFieldPart } from "./look";

export type DateTimeFieldMode = "date" | "time" | "dateTime";

export type DateTimeFieldProps = {
  /** Picker mode: `"time"` (default), `"date"`, or `"dateTime"` (full date/dateTime picker on native mobile). */
  mode?: DateTimeFieldMode;
  /** Controlled value (`"HH:mm"`, `"YYYY-MM-DD"`, or `"YYYY-MM-DDTHH:mm"`). */
  value?: string;
  /** Initial value when uncontrolled (default `"09:30"`). */
  defaultValue?: string;
  /** Runs when any segment or native picker value changes. */
  onChange?: (event: { value: string }) => void;
  /** Earliest allowed value. */
  min?: string;
  /** Latest allowed value. */
  max?: string;
  /** Smallest time unit edited by the segmented field (default `"minute"`). */
  precision?: BaseTimeFieldProps["precision"];
  /** 12. Or 24-hour clock for the segmented field (defaults to `localeSettings().hourCycle`). */
  hourCycle?: BaseTimeFieldProps["hourCycle"];
  /** Minute interval step (1..30, divisor of 60) for native picker. */
  minuteInterval?: number;
  /** Shows a leading clock icon (default `true`). */
  icon?: boolean;
  /** Override whether to render the OS-native mobile picker on supporting hosts. */
  native?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function DateTimeField(props: DateTimeFieldProps) {
  const field = FieldContext();
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const invalid = () => Boolean(props.invalid || field?.invalid());
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined;
  const accessibleLabel = () => props.accessibilityLabel ?? field?.label();
  const nativePicker = () =>
    (props.native ?? useNativeControl("datetime")) ? (nativeControlsModule()?.DateTimePicker ?? null) : null;
  const hourCycle = (): BaseTimeFieldProps["hourCycle"] => {
    if (props.hourCycle !== undefined) return props.hourCycle;
    const sys = localeSettings().hourCycle;
    return sys === "h11" || sys === "h12" ? "h12" : "h23";
  };
  const options = () => ({ invalid: invalid() });
  const part = (name: DateTimeFieldPart) => look(dateTimeFieldLook, name, options());

  return (
    <If
      when={nativePicker()}
      else={
        <View
          disabled={disabled()}
          testID={props.testID === undefined ? undefined : props.testID + "-container"}
          class={cx(part("container"), props.class)}
          focusWithinStyle={fieldFocusWithinStyle(invalid())}
          style={[
            {
              borderCurve: cornerCurve(),
              ...controlStateStyles("text-field", { invalid: invalid() }).style,
              ...fieldRestRingStyle(invalid()),
              ...surfaceMotion(),
            },
            props.style ?? null,
          ]}
        >
          <If when={props.icon ?? true}>
            <View class={part("leading")}>
              <Icon name="clock" size={iconSize("sm")} tone="muted" />
            </View>
          </If>
          <BaseTimeField
            value={props.value}
            defaultValue={props.defaultValue ?? "09:30"}
            min={props.min ?? null}
            max={props.max ?? null}
            precision={props.precision}
            hourCycle={hourCycle()}
            onChange={(event) => props.onChange?.({ value: event.value })}
            disabled={disabled()}
            accessibilityLabel={accessibleLabel()}
            accessibilityDescribedBy={describedBy()}
            accessibilityState={{ invalid: invalid(), disabled: disabled() }}
            testID={props.testID}
            segmentClass={part("segment")}
          />
        </View>
      }
    >
      {(Picker) => {
        const SysPicker = Picker();
        return (
          <SysPicker
            mode={props.mode ?? "time"}
            value={props.value ?? props.defaultValue ?? "09:30"}
            min={props.min ?? null}
            max={props.max ?? null}
            minuteInterval={props.minuteInterval}
            disabled={disabled()}
            accessibilityLabel={accessibleLabel()}
            accessibilityDescribedBy={describedBy()}
            accessibilityState={{ invalid: invalid(), disabled: disabled() }}
            testID={props.testID}
            class={props.class}
            style={[{ accentColor: primaryAccentColor() }, props.style ?? null]}
            onChange={(event) => props.onChange?.({ value: event.value })}
          />
        );
      }}
    </If>
  );
}
