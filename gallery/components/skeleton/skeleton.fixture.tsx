import { mount, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Skeleton } from "xshell-ui";
import shellUi from "xshell-ui/themes/shellui";

function Fixture() {
  untracked(() => applyTheme(shellUi));
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <Skeleton testID="avatar" shape="circle" width={40} />
      <Skeleton testID="card" shape="rect" width={200} height={64} />
      <Skeleton testID="lines" lines={3} />
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
