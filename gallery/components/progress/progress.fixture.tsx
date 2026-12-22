import { mount, signal, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Progress } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  void Storage.getItem("theme").then(() => {
    applyTheme(shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-4 p-4">
        <Progress testID="det" value={64} accessibilityLabel="Sync progress" />
        <Progress testID="indet" indeterminate accessibilityLabel="Connecting" />
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
