// Horizontal and vertical Separators under the theme in storage.

import { mount, signal, Storage, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Separator } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  const ready = signal(false);
  void Storage.getItem("theme").then((name) => {
    applyTheme(name === "apple" ? apple : shellUi);
    ready.set(true);
  });
  return (
    <If when={ready()}>
      <View class="bg-background flex-1 gap-3 p-4">
        <Text>Above</Text>
        <Separator testID="horizontal" />
        <View class="flex-row items-center gap-3">
          <Text>Left</Text>
          <Separator testID="vertical" orientation="vertical" />
          <Text>Right</Text>
        </View>
      </View>
    </If>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
