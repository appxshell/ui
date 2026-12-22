// Spinners across sizes under the theme in storage.

import { mount, signal, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Spinner } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  void Storage.getItem("theme").then(() => {
    applyTheme(shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 flex-row items-center gap-4 p-4">
        <Spinner testID="sm" size={12} accessibilityLabel="Syncing" />
        <Spinner testID="md" />
        <Spinner testID="lg" size={20} tone="neutral" />
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
