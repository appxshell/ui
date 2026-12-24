import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Field, Switch } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

function Fixture() {
  const ready = signal(false);
  const on = signal(false);
  void Storage.getItem("theme").then((name) => {
    applyTheme(name === "winui" ? winui : shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-3 p-4">
        <Switch testID="main" label="Auto relay" checked={on()} onChange={({ checked: v }) => on.set(v)} />
        <Field label="Compliance" error="Consent required">
          <Switch testID="invalid" label="Required consent" />
        </Field>
        <Switch testID="disabled" label="Locked" checked disabled />
        <Text testID="state">{on() ? "state on" : "state off"}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
