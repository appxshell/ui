import { mount, signal, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Slider } from "xshell-ui";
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
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
