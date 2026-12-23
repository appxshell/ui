import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, DateTimeField } from "xshell-ui";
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
      <Text testID="value">{`time ${time()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
