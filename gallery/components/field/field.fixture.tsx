import { mount, signal, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Field, TextField } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  void Storage.getItem("theme").then(() => {
    applyTheme(shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-3 p-4">
        <Field testID="help" label="Relay host" description="Optional self-hosted iroh relay">
          <TextField accessibilityLabel="Relay host" placeholder="relay.xshell.app" />
        </Field>
        <Field testID="err" label="Node key" description="Hidden when invalid" error="Key is required">
          <TextField accessibilityLabel="Node key" invalid defaultValue="" />
        </Field>
        <Field testID="req" label="Endpoint" required>
          <TextField accessibilityLabel="Endpoint" />
        </Field>
        <Field testID="multi" label="Pair">
          <TextField accessibilityLabel="First" />
          <TextField accessibilityLabel="Second" />
        </Field>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
