import { mount, signal, Text, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Link } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  const clicks = signal(0);
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <Link testID="main" label="Open documentation" onPress={() => clicks.set(clicks() + 1)} external />
      <Link testID="muted" label="Privacy policy" variant="muted" />
      <Link testID="disabled" label="Unavailable" disabled />
      <Text testID="count">{`clicks ${clicks()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
