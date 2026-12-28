// Badges across tones under the theme in storage. CSS paints a glass whose fill the tests can read.

import { mount, signal, Storage, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyPreferences, applyTheme, Badge } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";
import winui from "xshell-ui/themes/winui";

function Fixture() {
  const ready = signal(false);
  void Storage.getItem("theme").then((name) => {
    applyPreferences({ material: { backend: "css" } });
    applyTheme(name === "apple" ? apple : name === "winui" ? winui : shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 flex-row flex-wrap items-start gap-2 p-4">
        <Badge testID="neutral" label="Draft" />
        <Badge testID="accent" tone="accent" label="Shell UI" />
        <Badge testID="info" tone="info" label="Relay" />
        <Badge testID="success" tone="success" label="Direct · 12 ms" />
        <Badge testID="warning" tone="warning" label="Approval" />
        <Badge testID="destructive" tone="destructive" label="Offline" />
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
