import { mount, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Icon } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  return (
    <View class="bg-background flex-1 flex-row items-center gap-3 p-4">
      <Icon testID="sm" name="check" size={12} />
      <Icon testID="md" name="sparkles" tone="accent" accessibilityLabel="Magic" />
      <Icon testID="lg" name="shield" size={20} tone="success" />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
