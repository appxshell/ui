// Kbd acceptance fixture.

import { mount, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Kbd } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  applyTheme(shellUi);
  return (
    <View class="bg-background flex-1 items-start gap-4 p-6">
      <Kbd testID="chord" keys="mod+shift+p" />
      <Kbd testID="word" keys="alt+space" />
      <Kbd testID="single" keys="escape" />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
