import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Checkbox, Field } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  const checked = signal(false);
  void Storage.getItem("theme").then(() => {
    applyTheme(shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-3 p-4">
        <Checkbox
          testID="main"
          label="Remember node"
          checked={checked()}
          onChange={({ checked: v }) => checked.set(v)}
        />
        <Checkbox testID="mixed" label="Select all" indeterminate />
        <Field label="Terms" error="Must accept">
          <Checkbox testID="invalid" label="Accept terms" />
        </Field>
        <Checkbox testID="disabled" label="Disabled" disabled />
        <Text testID="state">{checked() ? "checked yes" : "checked no"}</Text>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
