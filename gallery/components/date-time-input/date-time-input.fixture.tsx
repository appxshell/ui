import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  applyPreferences,
  applyTheme,
  Button,
  DateTimeInput,
  type DateTimeInputMode,
  Field,
  FieldLabel,
  Select,
} from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

function Fixture() {
  untracked(() => {
    applyTheme(shellUi);
    applyPreferences({ locale: "en-US" });
  });
  const time = signal("14:30");
  const fieldTime = signal("09:00");
  const date = signal("2026-12-24");
  const dateTime = signal("2026-12-24T14:30");
  const bounded = signal("2026-12-15");
  const boundedTime = signal("");
  const maxDayTime = signal("");
  const uncontrolled = signal("none");
  const switchMode = signal<DateTimeInputMode>("date");
  const switchValue = signal("2026-12-24");
  return (
    <View class="bg-background flex-1 flex-row gap-3 p-4">
      <View class="flex-1 gap-2">
        <DateTimeInput
          testID="main"
          accessibilityLabel="Scheduled window"
          value={time()}
          onChange={({ value: v }) => time.set(v)}
        />
        <DateTimeInput testID="disabled" value="08:00" disabled />
        <Field testID="field">
          <FieldLabel testID="field-label">Field scheduled window</FieldLabel>
          <DateTimeInput testID="field-named" value={fieldTime()} onChange={({ value: v }) => fieldTime.set(v)} />
        </Field>
        <Field testID="disabled-field" disabled>
          <FieldLabel testID="disabled-field-label">Field disabled window</FieldLabel>
          <DateTimeInput testID="field-disabled" value="09:00" />
        </Field>
        <Field testID="field-date">
          <FieldLabel testID="field-date-label">Field picked date</FieldLabel>
          <DateTimeInput testID="field-date-input" mode="date" value="2026-12-24" />
        </Field>
        <Text testID="value">{`time ${time()}`}</Text>
        <Text testID="date-value">{`date ${date()}`}</Text>
        <Text testID="datetime-value">{`datetime ${dateTime()}`}</Text>
        <Text testID="bounded-value">{`bounded ${bounded()}`}</Text>
        <Text testID="bounded-time-value">{`boundedTime ${boundedTime() || "empty"}`}</Text>
        <Text testID="max-day-time-value">{`maxDayTime ${maxDayTime() || "empty"}`}</Text>
        <Text testID="field-time-value">{`fieldTime ${fieldTime()}`}</Text>
        <Text testID="uncontrolled-value">{`uncontrolled ${uncontrolled()}`}</Text>
      </View>
      <View class="flex-1 gap-2">
        <DateTimeInput
          testID="date"
          mode="date"
          accessibilityLabel="Picked date"
          value={date()}
          onChange={({ value: v }) => date.set(v)}
        />
        <DateTimeInput testID="date-empty" mode="date" accessibilityLabel="Empty date" />
        <DateTimeInput
          testID="dateTime"
          mode="dateTime"
          accessibilityLabel="Picked date and time"
          value={dateTime()}
          onChange={({ value: v }) => dateTime.set(v)}
        />
        <DateTimeInput
          testID="date-bounded"
          mode="date"
          accessibilityLabel="Bounded date"
          value={bounded()}
          min="2026-12-10"
          max="2026-12-20"
          onChange={({ value: v }) => bounded.set(v)}
        />
        <DateTimeInput
          testID="dateTime-bounded"
          mode="dateTime"
          accessibilityLabel="Bounded date and time"
          value={boundedTime()}
          min="2026-12-24T09:30"
          max="2026-12-24T17:00"
          onChange={({ value: v }) => boundedTime.set(v)}
        />
        <DateTimeInput
          testID="dateTime-maxday"
          mode="dateTime"
          accessibilityLabel="Date time max day"
          value={maxDayTime()}
          min="2026-12-24T09:00"
          max="2026-12-24"
          onChange={({ value: v }) => maxDayTime.set(v)}
        />
        <DateTimeInput
          testID="date-uncontrolled"
          mode="date"
          accessibilityLabel="Uncontrolled date"
          defaultValue="2026-12-24"
          onChange={({ value: v }) => uncontrolled.set(v)}
        />
        <DateTimeInput
          testID="date-disabled"
          mode="date"
          accessibilityLabel="Disabled date"
          value="2026-12-24"
          disabled
        />
        <Select testID="select" accessibilityLabel="Plain select" items={[{ value: "a", label: "Choice" }]} />
        <DateTimeInput
          testID="date-switch"
          mode={switchMode()}
          accessibilityLabel="Switching field"
          value={switchValue()}
          onChange={({ value: v }) => switchValue.set(v)}
        />
        <View class="flex-row gap-2">
          <Button
            testID="winui-default"
            label="WinUI"
            onPress={() => {
              applyPreferences({ locale: "en-US" });
              applyTheme(winui);
            }}
          />
          <Button testID="locale-zh" label="中文" onPress={() => applyPreferences({ locale: "zh-CN" })} />
          <Button testID="locale-gb" label="English GB" onPress={() => applyPreferences({ locale: "en-GB" })} />
        </View>
        <View class="flex-row gap-2">
          <Button testID="change-date" label="Change date" onPress={() => date.set("2026-12-25")} />
          <Button
            testID="switch-mode"
            label="Switch mode"
            onPress={() => {
              switchMode.set("dateTime");
              switchValue.set("2026-12-25T10:45");
            }}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
