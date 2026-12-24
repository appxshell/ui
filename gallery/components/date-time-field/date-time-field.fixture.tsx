import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, DateTimeField, Field } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const time = signal("14:30");
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <DateTimeField
        testID="main"
        accessibilityLabel="Scheduled window"
        value={time()}
        onChange={({ value: v }) => time.set(v)}
      />
      <DateTimeField testID="disabled" value="08:00" disabled />
      <Field testID="field" label="Field scheduled window">
        <DateTimeField testID="field-named" value="09:00" />
      </Field>
      <Field testID="disabled-field" label="Field disabled window" disabled>
        <DateTimeField testID="field-disabled" value="09:00" />
      </Field>
      <Text testID="value">{`time ${time()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
