import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Toggle } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  const pressed = signal(false);
  void Storage.getItem("theme").then(() => {
    applyTheme(shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 items-start gap-3 p-4">
        <Toggle testID="main" label="Pin" pressed={pressed()} onChange={({ pressed: v }) => pressed.set(v)} />
        <Toggle testID="disabled" label="Locked" disabled />
        <Text testID="state">{pressed() ? "pressed yes" : "pressed no"}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
