import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Field, Slider } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const volume = signal(64);
  return (
    <View class="bg-background flex-1 gap-4 p-4">
      <Slider
        testID="main"
        accessibilityLabel="Output gain"
        value={volume()}
        onChange={({ value: v }) => volume.set(v)}
        valueVisible
        formatValue={(v) => `${Math.round(v)}%`}
      />
      <Slider testID="disabled" accessibilityLabel="Locked gain" value={40} disabled />
      <Field testID="field" label="Field output gain">
        <Slider testID="field-named" value={volume()} onChange={({ value: v }) => volume.set(v)} />
      </Field>
      <Field testID="disabled-field" label="Disabled gain field" disabled>
        <Slider testID="field-disabled" value={40} />
      </Field>
      <Text testID="value">{`gain ${Math.round(volume())}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
