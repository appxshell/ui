// DateTimeInput: segmented time entry wrapping nsh/base TimeField, and date / dateTime entry
// wrapping nsh/base DatePicker's trigger and popup, with FieldContext inheritance,
// `fieldEdge` styling, native mobile pickers and a localised display value.

import {
  cleanup,
  computed,
  localeSettings,
  signal,
  type StyleProp,
  Text,
  untracked,
  View,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import {
  type CalendarEntry,
  DatePicker as BaseDatePicker,
  type DatePickerValue,
  TimeField as BaseTimeField,
  type TimeFieldProps as BaseTimeFieldProps,
} from "nsh/base";

import {
  activeLocale,
  buttonRadius,
  cornerCurve,
  cx,
  FieldContext,
  fieldFocusWithinStyle,
  fieldRadius,
  fieldRestRingStyle,
  fieldStateStyles,
  fieldTriggerFocusStyle,
  fontWeightFor,
  type Glass,
  iconSize,
  look,
  nativeControlsModule,
  pickerPresentation,
  popupChromeProps,
  primaryAccentColor,
  surfaceMotion,
  uiString,
  useNativeControl,
} from "../core";
import { Icon } from "../icon";
import { dateTimeInputLook, type DateTimeInputPart } from "./look";

export type DateTimeInputMode = "date" | "time" | "dateTime";

export type DateTimeInputProps = {
  /** Picker mode: `"time"` (default), `"date"` (closes on a picked day), or `"dateTime"` (date and time). */
  mode?: DateTimeInputMode;
  /** Controlled value (`"HH:mm"`, `"YYYY-MM-DD"`, or `"YYYY-MM-DDTHH:mm"`). */
  value?: string;
  /** Initial value when uncontrolled (`"09:30"` for time only; empty for date and dateTime). */
  defaultValue?: string;
  /** Runs when any segment, native picker or date picker value changes. */
  onChange?: (event: { value: string }) => void;
  /**
   * Earliest allowed value. In date modes days outside it are disabled; picked or edited values outside the bounds
   * clamp to the nearest allowed value.
   */
  min?: string;
  /**
   * Latest allowed value. In date modes days outside it are disabled; picked or edited values outside the bounds clamp
   * to the nearest allowed value. A date-only `max` includes the whole day in `dateTime`.
   */
  max?: string;
  /** Smallest time unit edited by the segmented field or the dateTime popup's time field (default `"minute"`). */
  precision?: BaseTimeFieldProps["precision"];
  /** Hour format, `"h12"` or `"h23"`, for the time field and dateTime popup (defaults to `localeSettings().hourCycle`). */
  hourCycle?: BaseTimeFieldProps["hourCycle"];
  /** Minute interval step (1..30, divisor of 60) for native picker only. */
  minuteInterval?: number;
  /** Shows a leading icon (calendar for date modes, clock for time; default `true`). */
  icon?: boolean;
  /** Override whether to render the OS-native mobile picker on supporting hosts. */
  native?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  /**
   * Draws the field and its calendar as glass; under a `"clear"` field the calendar is not clear. An error keeps its
   * red edge.
   */
  glass?: Glass;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

type DateMode = Exclude<DateTimeInputMode, "time">;

const FITS: Record<DateMode, RegExp> = {
  date: /^\d{4}-\d{2}-\d{2}$/,
  dateTime: /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?)?$/,
};

/** The ISO value with its time to the second; a date alone is the start of that day, or its end. */
function toSecond(value: string, end = false): string {
  if (value.length === 10) return value + (end ? "T23:59:59" : "T00:00:00");
  return value.length === 16 ? `${value}:00` : value;
}

/** The allowed value nearest to `value`; ISO values of one length sort as text. */
function clamp(value: string, min: string | undefined, max: string | undefined): string {
  const at = toSecond(value);
  const low = min && toSecond(min);
  const high = max && toSecond(max, true);
  if (low && at < low) return low;
  return high && at > high ? high : at;
}

/** Today in the local time zone, as an ISO date. */
function today(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export function DateTimeInput(props: DateTimeInputProps) {
  const field = FieldContext();
  const disabled = () => Boolean(props.disabled || field?.disabled());
  const invalid = () => Boolean(props.invalid || field?.invalid());
  const describedBy = () => props.accessibilityDescribedBy ?? field?.describedBy() ?? undefined;
  const accessibleLabel = () => props.accessibilityLabel ?? field?.label();
  const mode = (): DateTimeInputMode => props.mode ?? "time";
  const triggerRef = signal<ViewRef | null>(null);
  if (field) cleanup(field.register({ element: () => (mode() === "time" ? null : triggerRef()) }));
  const innerValue = signal<string | null>(untracked(() => props.defaultValue ?? (mode() === "time" ? "09:30" : null)));
  const currentValue = () => props.value ?? innerValue();
  const nativePicker = () =>
    (props.native ?? useNativeControl("datetime")) ? (nativeControlsModule()?.DateTimePicker ?? null) : null;
  const hourCycle = (): BaseTimeFieldProps["hourCycle"] => {
    if (props.hourCycle !== undefined) return props.hourCycle;
    const sys = localeSettings().hourCycle;
    return sys === "h11" || sys === "h12" ? "h12" : "h23";
  };
  const open = signal(false);
  // What holds much text takes glass that is not clear.
  const chrome = computed(() => popupChromeProps(Boolean(props.glass), pickerPresentation()));
  const part = (name: DateTimeInputPart) =>
    look(dateTimeInputLook, name, {
      invalid: invalid(),
      open: open(),
    });

  const firstDayOfWeek = (): number => (localeSettings().firstDayOfWeek ?? 1) % 7;

  const day = (value: string | undefined) => value?.slice(0, 10);
  const dayRefused = (date: string): boolean => date !== day(clamp(date, day(props.min), day(props.max)));

  /** The value of a date mode; none while it is empty or does not fit the mode. */
  const dateValue = computed((): string | null => {
    const value = currentValue();
    const current = mode();
    return value && current !== "time" && FITS[current].test(value) ? value : null;
  });

  const localeFormat = (iso: string, options: Intl.DateTimeFormatOptions): string =>
    new Intl.DateTimeFormat(activeLocale(), { ...options, timeZone: "UTC" }).format(new Date(`${toSecond(iso)}Z`));

  const displayText = (): string => {
    const value = dateValue();
    const withTime = mode() === "dateTime";
    if (!value) return uiString(withTime ? "chooseDateTime" : "chooseDate");
    return localeFormat(value, {
      year: "numeric",
      month: "short",
      day: "numeric",
      ...(withTime ? { hour: "2-digit", minute: "2-digit", hourCycle: hourCycle() } : {}),
      ...(withTime && props.precision === "second" ? { second: "2-digit" } : {}),
    });
  };

  const commit = (value: string) => {
    if (props.value === undefined) innerValue.set(value);
    props.onChange?.({ value });
  };

  const pick = (value: string) =>
    commit(
      mode() === "date"
        ? clamp(value, day(props.min), day(props.max)).slice(0, 10)
        : clamp(value, props.min, props.max).slice(0, props.precision === "second" ? 19 : 16),
    );

  const renderCalendarItem = (item: CalendarEntry) => {
    switch (item.kind) {
      case "previous":
        return <Icon name="chevron-left" size={iconSize("sm")} tone="muted" />;
      case "next":
        return <Icon name="chevron-right" size={iconSize("sm")} tone="muted" />;
      case "weekday":
        // 1 September 2024 is a Sunday, weekday 0.
        return <Text class={part("weekday")}>{localeFormat(`2024-09-0${1 + item.value}`, { weekday: "short" })}</Text>;
      case "month":
      case "monthToggle":
        return (
          <Text class={part("dayLabel")}>
            {localeFormat(`2024-${String(item.value).padStart(2, "0")}-01`, { month: "short" })}
          </Text>
        );
      case "day":
        return (
          <Text class={part("dayLabel")} style={{ fontWeight: item.today ? fontWeightFor("title") : undefined }}>
            {String(item.value)}
          </Text>
        );
      case "year":
      case "yearToggle":
        return <Text class={part("dayLabel")}>{String(item.value)}</Text>;
    }
  };

  const fieldState = computed(() => fieldStateStyles("input", { glass: props.glass, invalid: invalid() }));
  const triggerState = computed(() =>
    fieldStateStyles("select-trigger", { glass: props.glass, invalid: invalid(), held: open() }),
  );

  const renderTrigger = () => (
    <View
      ref={(el) => triggerRef.set(el)}
      disabled={disabled()}
      accessibilityState={{ invalid: invalid(), disabled: disabled() }}
      testID={props.testID}
      class={cx(part("trigger"), props.class)}
      hoverStyle={triggerState().hoverStyle}
      activeStyle={triggerState().activeStyle}
      focusVisibleStyle={fieldTriggerFocusStyle(invalid())}
      style={[
        {
          borderCurve: cornerCurve(fieldRadius()),
          ...triggerState().style,
          ...fieldRestRingStyle(invalid()),
          ...surfaceMotion(),
        },
        props.style ?? null,
      ]}
    >
      <If when={props.icon ?? true}>
        <View class={part("leading")}>
          <Icon name="calendar" size={iconSize("sm")} tone="muted" />
        </View>
      </If>
      <Text class={part(dateValue() ? "value" : "placeholder")} style={{ numberOfLines: 1 }}>
        {displayText()}
      </Text>
    </View>
  );

  const renderTimeField = () => (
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
        onChange={(event) => commit(event.value)}
        disabled={disabled()}
        accessibilityLabel={accessibleLabel()}
        accessibilityDescribedBy={describedBy()}
        accessibilityState={{ invalid: invalid(), disabled: disabled() }}
        testID={props.testID}
        segmentClass={part("segment")}
        separatorClass={part("separator")}
      />
    </View>
  );

  const renderDateField = () => (
    <BaseDatePicker
      value={dateValue()}
      disabled={disabled()}
      accessibilityLabel={accessibleLabel()}
      accessibilityDescribedBy={describedBy()}
      timePrecision={mode() === "dateTime" ? (props.precision ?? "minute") : null}
      hourCycle={hourCycle()}
      firstDayOfWeek={firstDayOfWeek()}
      defaultMonth={clamp(today(), props.min, props.max).slice(0, 10)}
      presentation={pickerPresentation()}
      offset={4}
      margin={8}
      timeAccessibilityLabel={uiString("time")}
      disabledMatcher={dayRefused}
      popupClass={part("popup")}
      popupStyle={chrome().popupStyle}
      popupStartingStyle={chrome().popupStartingStyle}
      popupEndingStyle={chrome().popupEndingStyle}
      backdropClass={part("backdrop")}
      backdropStyle={chrome().scrimStyle}
      calendarClass={part("calendar")}
      headerClass={part("calendarHeader")}
      bodyClass={part("calendarBody")}
      monthClass={part("calendarMonth")}
      rowClass={part("calendarRow")}
      itemClass={part("day")}
      itemStyle={{ borderCurve: cornerCurve(buttonRadius()) }}
      renderItem={renderCalendarItem}
      previousAccessibilityLabel={uiString("previousMonth")}
      nextAccessibilityLabel={uiString("nextMonth")}
      timeClass={part("timeRow")}
      timeFieldClass={part("timeField")}
      timeLabel={<Text class={part("timeLabel")}>{uiString("time")}</Text>}
      segmentClass={part("segment")}
      separatorClass={part("popupSeparator")}
      trigger={renderTrigger()}
      onOpenChange={(event) => open.set(event.open)}
      onChange={(event: { value: DatePickerValue }) => {
        if (typeof event.value !== "string") return;
        pick(event.value);
      }}
    />
  );

  return (
    <If
      when={nativePicker()}
      else={
        <If when={mode() === "time"} else={renderDateField()}>
          {renderTimeField()}
        </If>
      }
    >
      {(Picker) => {
        const SysPicker = Picker();
        return (
          <SysPicker
            mode={mode()}
            value={currentValue()}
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
            onChange={(event: { value: string }) => commit(event.value)}
          />
        );
      }}
    </If>
  );
}
